export function FieldError({ id, message }: { id: string, message?: string }) {
  if (!message) return null;

  return <p className="text-base font-medium text-red-700" id={id}>{message}</p>;
};