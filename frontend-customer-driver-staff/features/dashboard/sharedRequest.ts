const pendingRequests = new Map<string, Promise<unknown>>();

export function sharedRequest<T>(key: string, request: () => Promise<T>): Promise<T> {
  const pending = pendingRequests.get(key);
  if (pending) return pending as Promise<T>;

  const promise = request();
  pendingRequests.set(key, promise);
  const clear = () => {
    if (pendingRequests.get(key) === promise) pendingRequests.delete(key);
  };
  void promise.then(clear, clear);
  return promise;
}
