-- ============================================================
-- ZoodBuy Production Migration Script (Idempotent)
-- Run this script once in the Supabase Dashboard -> SQL Editor.
-- ============================================================

-- 1. Products: per-size inventory JSONB (e.g. {"40": 3, "41": 4})
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS size_stock jsonb DEFAULT NULL;

-- Clean any legacy __reviews keys from specs and seed sample size_stock for shoes
UPDATE public.products
SET
  size_stock = CASE
    WHEN slug = 'kafsh-running' OR name LIKE '%کتانی رانینگ%' THEN '{"40": 2, "41": 3, "42": 4, "43": 3, "44": 2}'::jsonb
    WHEN slug = 'nike-air-zoom-sports-shoes' OR name LIKE '%نایک Air Zoom%' THEN '{"40": 2, "41": 2, "42": 3, "43": 3, "44": 1, "45": 1}'::jsonb
    ELSE size_stock
  END;

-- 2. Orders: store shipping address snapshot, coupon info, and payment status
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS shipping_address jsonb,
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'paid',
  ADD COLUMN IF NOT EXISTS coupon_code text,
  ADD COLUMN IF NOT EXISTS coupon_discount bigint NOT NULL DEFAULT 0;

-- 3. Order Items: store immutable purchase-time snapshots & selected size
ALTER TABLE public.order_items
  ALTER COLUMN product_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS product_uuid uuid REFERENCES public.products(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS product_name text,
  ADD COLUMN IF NOT EXISTS unit_price numeric,
  ADD COLUMN IF NOT EXISTS discount_percent integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS product_image text,
  ADD COLUMN IF NOT EXISTS selected_size text;

-- 4. Dedicated Reviews table with (product_id, user_id) unique constraint
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  user_name text NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text NOT NULL CHECK (char_length(trim(comment)) >= 3),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT reviews_product_user_unique UNIQUE (product_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON public.reviews(product_id);

-- Migrate any real user reviews from products.specs.__reviews into public.reviews
INSERT INTO public.reviews (product_id, user_id, user_name, rating, comment)
SELECT
  p.id,
  (rev->>'userId')::uuid,
  COALESCE(NULLIF(rev->>'userName', ''), 'کاربر زودبای'),
  LEAST(5, GREATEST(1, COALESCE((rev->>'rating')::integer, 5))),
  rev->>'comment'
FROM public.products p,
  jsonb_array_elements(
    CASE
      WHEN p.specs IS NOT NULL AND jsonb_typeof(p.specs->'__reviews') = 'array'
      THEN p.specs->'__reviews'
      ELSE '[]'::jsonb
    END
  ) AS rev
WHERE
  (rev->>'id') NOT LIKE 'init-%'
  AND (rev->>'userId') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND EXISTS (SELECT 1 FROM public.users u WHERE u.id = (rev->>'userId')::uuid)
ON CONFLICT (product_id, user_id) DO NOTHING;

-- Strip __reviews metadata out of products.specs
UPDATE public.products
SET specs = specs - '__reviews'
WHERE specs IS NOT NULL AND specs ? '__reviews';

-- 5. Atomic Order Creation RPC with Row-Level Locking (FOR UPDATE)
CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_user_id uuid,
  p_address_id uuid,
  p_order_number bigint,
  p_order_date text,
  p_items jsonb,
  p_coupon_code text DEFAULT NULL,
  p_payment_status text DEFAULT 'paid'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_addr record;
  v_shipping_address jsonb;
  v_item jsonb;
  v_prod record;
  v_prod_id uuid;
  v_qty integer;
  v_size text;
  v_size_stock_val integer;
  v_new_size_stock jsonb;
  v_unit_price numeric;
  v_subtotal bigint := 0;
  v_coupon_discount bigint := 0;
  v_norm_coupon text;
  v_final_total bigint;
  v_order_id uuid;
  v_legacy_id bigint;
BEGIN
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'سبد خرید خالی است';
  END IF;

  -- Verify address ownership server-side
  SELECT id, province, city, postal_code, address
  INTO v_addr
  FROM public.addresses
  WHERE id = p_address_id AND user_id = p_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'آدرس انتخاب‌شده معتبر نیست یا متعلق به شما نیست';
  END IF;

  v_shipping_address := jsonb_build_object(
    'addressId', v_addr.id::text,
    'province', v_addr.province,
    'city', v_addr.city,
    'postalCode', v_addr.postal_code,
    'fullAddress', v_addr.address
  );

  -- First pass: lock products in deterministic UUID order, validate stock & compute subtotal
  FOR v_item IN
    SELECT value
    FROM jsonb_array_elements(p_items)
    ORDER BY (value->>'product_uuid') ASC
  LOOP
    v_prod_id := (v_item->>'product_uuid')::uuid;
    v_qty := (v_item->>'quantity')::integer;
    v_size := NULLIF(trim(COALESCE(v_item->>'selected_size', '')), '');

    IF v_qty IS NULL OR v_qty <= 0 THEN
      RAISE EXCEPTION 'تعداد محصول نامعتبر است';
    END IF;

    SELECT * INTO v_prod
    FROM public.products
    WHERE id = v_prod_id
    FOR UPDATE;

    IF NOT FOUND OR v_prod.is_active IS NOT TRUE THEN
      RAISE EXCEPTION 'یک یا چند محصول انتخاب‌شده موجود یا فعال نیست';
    END IF;

    IF v_prod.size_stock IS NOT NULL AND jsonb_typeof(v_prod.size_stock) = 'object' THEN
      IF v_size IS NULL OR NOT (v_prod.size_stock ? v_size) THEN
        RAISE EXCEPTION 'لطفا سایز معتبر برای «%» انتخاب کنید', v_prod.name;
      END IF;

      v_size_stock_val := COALESCE((v_prod.size_stock ->> v_size)::integer, 0);
      IF v_size_stock_val < v_qty THEN
        RAISE EXCEPTION 'موجودی سایز % برای «%» کافی نیست', v_size, v_prod.name;
      END IF;

      v_new_size_stock := jsonb_set(
        v_prod.size_stock,
        ARRAY[v_size],
        to_jsonb(v_size_stock_val - v_qty)
      );

      UPDATE public.products
      SET
        size_stock = v_new_size_stock,
        in_stock = (
          SELECT COALESCE(SUM((val)::integer), 0)
          FROM jsonb_each_text(v_new_size_stock) AS t(k, val)
        ),
        updated_at = now()
      WHERE id = v_prod.id;
    ELSE
      IF v_prod.in_stock < v_qty THEN
        RAISE EXCEPTION 'موجودی کالای «%» کافی نیست', v_prod.name;
      END IF;

      UPDATE public.products
      SET
        in_stock = v_prod.in_stock - v_qty,
        updated_at = now()
      WHERE id = v_prod.id;
    END IF;

    v_unit_price := ROUND(GREATEST(0, v_prod.price - (v_prod.price * COALESCE(v_prod.discount_percent, 0)) / 100.0));
    v_subtotal := v_subtotal + (v_unit_price::bigint * v_qty);
  END LOOP;

  -- Authoritative server-side coupon evaluation
  v_norm_coupon := upper(trim(COALESCE(p_coupon_code, '')));
  IF v_norm_coupon <> '' THEN
    IF v_norm_coupon = 'ZOOD10' THEN
      v_coupon_discount := LEAST(1500000, ROUND(v_subtotal * 0.10)::bigint);
    ELSIF v_norm_coupon = 'WELCOME20' THEN
      IF v_subtotal < 500000 THEN
        RAISE EXCEPTION 'حداقل مبلغ سبد برای کد WELCOME20 پانصد هزار تومان است';
      END IF;
      v_coupon_discount := LEAST(2000000, ROUND(v_subtotal * 0.20)::bigint);
    ELSIF v_norm_coupon = 'VIP500' THEN
      IF v_subtotal < 3000000 THEN
        RAISE EXCEPTION 'حداقل مبلغ سبد برای کد VIP500 سه میلیون تومان است';
      END IF;
      v_coupon_discount := 500000;
    ELSE
      RAISE EXCEPTION 'کد تخفیف معتبر نیست';
    END IF;
    v_coupon_discount := LEAST(v_subtotal, v_coupon_discount);
  ELSE
    v_norm_coupon := NULL;
  END IF;

  v_final_total := GREATEST(0, v_subtotal - v_coupon_discount);

  INSERT INTO public.orders (
    order_number,
    user_id,
    status,
    order_date,
    total_price,
    shipping_address,
    coupon_code,
    coupon_discount,
    payment_status
  )
  VALUES (
    p_order_number,
    p_user_id,
    'در حال پردازش',
    p_order_date,
    v_final_total,
    v_shipping_address,
    v_norm_coupon,
    v_coupon_discount,
    COALESCE(NULLIF(p_payment_status, ''), 'paid')
  )
  RETURNING id INTO v_order_id;

  -- Second pass: insert snapshot order_items
  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_prod_id := (v_item->>'product_uuid')::uuid;
    v_qty := (v_item->>'quantity')::integer;
    v_size := NULLIF(trim(COALESCE(v_item->>'selected_size', '')), '');
    v_legacy_id := NULLIF(trim(COALESCE(v_item->>'legacy_id', '')), '')::bigint;

    SELECT * INTO v_prod FROM public.products WHERE id = v_prod_id;
    v_unit_price := ROUND(GREATEST(0, v_prod.price - (v_prod.price * COALESCE(v_prod.discount_percent, 0)) / 100.0));

    INSERT INTO public.order_items (
      order_id,
      product_id,
      product_uuid,
      quantity,
      product_name,
      unit_price,
      discount_percent,
      product_image,
      selected_size
    )
    VALUES (
      v_order_id,
      v_legacy_id,
      v_prod.id,
      v_qty,
      v_prod.name,
      v_unit_price,
      COALESCE(v_prod.discount_percent, 0),
      v_prod.image_src,
      v_size
    );
  END LOOP;

  RETURN jsonb_build_object(
    'orderId', p_order_number::text,
    'userId', p_user_id::text,
    'status', 'در حال پردازش',
    'date', p_order_date,
    'totalPrice', v_final_total,
    'shippingAddress', v_shipping_address,
    'couponCode', v_norm_coupon,
    'couponDiscount', v_coupon_discount,
    'paymentStatus', COALESCE(NULLIF(p_payment_status, ''), 'paid')
  );
END;
$$;

-- 6. Atomic Order Status Update RPC (restores/deducts stock + size_stock safely)
CREATE OR REPLACE FUNCTION public.update_order_status_atomic(
  p_order_number bigint,
  p_new_status text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order record;
  v_item record;
  v_prod record;
  v_becoming_cancelled boolean;
  v_leaving_cancelled boolean;
  v_size_val integer;
  v_new_size_stock jsonb;
BEGIN
  IF p_new_status NOT IN ('در حال پردازش', 'حمل شده', 'تحویل داده شده', 'لغو شده') THEN
    RAISE EXCEPTION 'وضعیت سفارش نامعتبر است';
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE order_number = p_order_number
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'سفارش موردنظر یافت نشد';
  END IF;

  v_becoming_cancelled := v_order.status <> 'لغو شده' AND p_new_status = 'لغو شده';
  v_leaving_cancelled := v_order.status = 'لغو شده' AND p_new_status <> 'لغو شده';

  IF v_becoming_cancelled OR v_leaving_cancelled THEN
    FOR v_item IN
      SELECT * FROM public.order_items WHERE order_id = v_order.id
    LOOP
      IF v_item.product_uuid IS NOT NULL THEN
        SELECT * INTO v_prod FROM public.products WHERE id = v_item.product_uuid FOR UPDATE;
        IF FOUND THEN
          IF v_item.selected_size IS NOT NULL
             AND v_prod.size_stock IS NOT NULL
             AND jsonb_typeof(v_prod.size_stock) = 'object'
             AND v_prod.size_stock ? v_item.selected_size
          THEN
            v_size_val := COALESCE((v_prod.size_stock ->> v_item.selected_size)::integer, 0);
            IF v_leaving_cancelled AND v_size_val < v_item.quantity THEN
              RAISE EXCEPTION 'موجودی سایز % برای «%» جهت فعال‌سازی مجدد کافی نیست', v_item.selected_size, v_prod.name;
            END IF;
            v_new_size_stock := jsonb_set(
              v_prod.size_stock,
              ARRAY[v_item.selected_size],
              to_jsonb(GREATEST(0, v_size_val + CASE WHEN v_becoming_cancelled THEN v_item.quantity ELSE -v_item.quantity END))
            );
            UPDATE public.products
            SET
              size_stock = v_new_size_stock,
              in_stock = (
                SELECT COALESCE(SUM((val)::integer), 0)
                FROM jsonb_each_text(v_new_size_stock) AS t(k, val)
              ),
              updated_at = now()
            WHERE id = v_prod.id;
          ELSE
            IF v_leaving_cancelled AND v_prod.in_stock < v_item.quantity THEN
              RAISE EXCEPTION 'موجودی کالای «%» جهت فعال‌سازی مجدد کافی نیست', v_prod.name;
            END IF;
            UPDATE public.products
            SET
              in_stock = GREATEST(0, v_prod.in_stock + CASE WHEN v_becoming_cancelled THEN v_item.quantity ELSE -v_item.quantity END),
              updated_at = now()
            WHERE id = v_prod.id;
          END IF;
        END IF;
      END IF;
    END LOOP;
  END IF;

  UPDATE public.orders
  SET status = p_new_status
  WHERE id = v_order.id;

  RETURN jsonb_build_object(
    'orderId', v_order.order_number::text,
    'status', p_new_status
  );
END;
$$;

-- 7. Enable RLS across all tables (server APIs use SUPABASE_SERVICE_ROLE_KEY)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- 8. Normalize legacy "لباس" product category to "کفش" / "پوشاک"
UPDATE public.products
SET category = CASE
  WHEN name LIKE '%کفش%' THEN 'کفش'
  ELSE 'پوشاک'
END
WHERE category = 'لباس';

-- 9. Database-backed Coupons table (shared source of truth)
CREATE TABLE IF NOT EXISTS public.coupons (
  code text PRIMARY KEY,
  type text NOT NULL CHECK (type IN ('percent', 'fixed')),
  value numeric NOT NULL CHECK (value > 0),
  max_discount bigint,
  min_order_total bigint,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

INSERT INTO public.coupons (code, type, value, max_discount, min_order_total, description)
VALUES
  ('ZOOD10', 'percent', 10, 1500000, NULL, '۱۰٪ تخفیف تا سقف ۱٬۵۰۰٬۰۰۰ تومان'),
  ('WELCOME20', 'percent', 20, 2000000, 500000, '۲۰٪ تخفیف خوش‌آمدگویی تا ۲٬۰۰۰٬۰۰۰ تومان (حداقل خرید ۵۰۰ هزار تومان)'),
  ('VIP500', 'fixed', 500000, NULL, 3000000, '۵۰۰٬۰۰۰ تومان تخفیف برای سفارش‌های بالای ۳ میلیون تومان')
ON CONFLICT (code) DO NOTHING;

-- 10. Contact Messages & Newsletter Subscribers tables
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
