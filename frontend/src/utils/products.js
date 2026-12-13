const capacityInMl = (size = '') => {
  const match = String(size).match(/([\d.]+)\s*(ml|litre|liter)/i);
  if (!match) return Number.POSITIVE_INFINITY;
  const value = Number(match[1]);
  return /ml/i.test(match[2]) ? value : value * 1000;
};

export const sortProductsByCapacity = (products) =>
  [...products].sort((left, right) => {
    const leftCapacity = capacityInMl(left.size);
    const rightCapacity = capacityInMl(right.size);
    if (leftCapacity === rightCapacity) return 0;
    return leftCapacity < rightCapacity ? -1 : 1;
  });
