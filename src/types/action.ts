/** Bentuk state standar untuk semua server action berbasis form. */
export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Partial<Record<string, string[]>>;
};
