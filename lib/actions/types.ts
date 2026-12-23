export type ActionResult<T = unknown> = {
  ok: boolean;
  error?: string;
  message?: string;
  data?: T;
};

export function actionOk<T = unknown>(message?: string, data?: T): ActionResult<T> {
  return { ok: true, message, data };
}

export function actionError(error: string): ActionResult<never> {
  return { ok: false, error };
}
