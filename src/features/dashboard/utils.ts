export const formatStepCount = (steps: number) => {
  return new Intl.NumberFormat().format(steps);
};
export const formatLastUpdated = (value: string) => {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return 'Waiting for updates';
  }

  return parsed.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
};
