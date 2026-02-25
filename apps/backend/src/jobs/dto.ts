export type CronJob = {
  pattern: string;
  task: () => void;
};
