export const environments = {
  practice: {
    baseURL: "https://practicesoftwaretesting.com/",
  },
} as const;

export type EnvironmentName = keyof typeof environments;
