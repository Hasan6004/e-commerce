import { Suspense } from "react";
import LoginForm from "./LoginForm";

const Login = () => {
  return (
    <main>
      <Suspense fallback={<p className="text-center font-vazir">در حال بارگذاری...</p>}>
        <LoginForm />
      </Suspense>
    </main>
  );
};

export default Login;
