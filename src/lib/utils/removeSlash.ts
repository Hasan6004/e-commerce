const removeSlash = function (date: string | undefined | null): string {
  return date ? date.replaceAll("/", "-") : "";
};

export default removeSlash;
