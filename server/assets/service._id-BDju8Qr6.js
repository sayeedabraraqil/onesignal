import { jsxs, jsx } from "react/jsx-runtime";
import { Link } from "@tanstack/react-router";
import { u as useLang, t } from "./router-DQnymRK8.js";
import "@tanstack/react-query";
import "lucide-react";
import "react";
import "clsx";
import "tailwind-merge";
import "framer-motion";
import "@tanstack/zod-adapter";
import "zod";
function ErrorView({
  error
}) {
  const lang = useLang();
  return /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-md px-4 py-24 text-center", children: [
    /* @__PURE__ */ jsx("h1", { className: "text-2xl font-bold", children: t("somethingWrong", lang) }),
    /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: error.message }),
    /* @__PURE__ */ jsx(Link, { to: "/directory", className: "mt-4 inline-block text-trust", children: t("backToDirectory", lang) })
  ] });
}
export {
  ErrorView as errorComponent
};
