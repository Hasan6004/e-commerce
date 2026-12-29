const Label = ({ htmlFor, content }: { htmlFor: string; content: string }) => {
  return (
    <label
      htmlFor={htmlFor}
      className="text-[13px] sm:text-[14px] font-semibold text-gray-700 font-vazir"
    >
      {content}
    </label>
  );
};

export default Label;
