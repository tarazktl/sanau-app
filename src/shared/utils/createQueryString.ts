export const createQueryString = (searchParams: URLSearchParams, name: string, value: string | string[]) => {
  const params = new URLSearchParams(searchParams.toString());

  if (Array.isArray(value)) {
    params.delete(name);
    value.forEach((val) => params.append(name, val));
  } else {
    params.set(name, value);
  }

  return params.toString();
};
