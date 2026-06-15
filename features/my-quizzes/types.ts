export type MyQuizzesAlertType = "success" | "error" | "info";

export type MyQuizzesAlertOptions = {
  title?: string;
  message: string;
  type?: MyQuizzesAlertType;
  showCancel?: boolean;
  onConfirm?: () => void;
};

export type MyQuizzesAlertConfig = {
  isOpen: boolean;
  title: string;
  message: string;
  type: MyQuizzesAlertType;
  showCancel: boolean;
  onConfirm: () => void;
};

export type ShowMyQuizzesAlert = (options: MyQuizzesAlertOptions) => void;
