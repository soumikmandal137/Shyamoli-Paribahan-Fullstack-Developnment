import { ChangeEvent, ReactNode } from "react";

export type BusForm = {
  first_name: string;
  last_name: string;
  email: string;
  address: string;
  password: string;
  confirm_password: string;
};

export type RegisterFormErrors = Partial<Record<keyof BusForm | "terms", string>>;

export type RegisterInputProps = {
  label: string;
  name: keyof BusForm;
  type?: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  icon: ReactNode;
  error?: string;
};