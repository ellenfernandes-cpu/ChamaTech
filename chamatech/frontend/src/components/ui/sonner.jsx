import { Toaster as Sonner } from "sonner";

export function Toaster(props) {
  const escuro = document.documentElement.classList.contains("dark");
  return (
    <Sonner
      theme={escuro ? "dark" : "light"}
      position="bottom-right"
      richColors
      closeButton
      {...props}
    />
  );
}
