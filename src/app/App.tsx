import { RouterProvider } from "react-router";
import { router } from "./routes";
import { MPPTProvider } from "./context/MPPTContext";

export default function App() {
  return (
    <MPPTProvider>
      <RouterProvider router={router} />
    </MPPTProvider>
  );
}