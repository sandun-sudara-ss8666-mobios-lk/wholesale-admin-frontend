export const isTokenExpired = (expiry) => {
  const currentDate = new Date();
  return expiry < currentDate.getTime();
};
