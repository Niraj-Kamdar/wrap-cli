import { GenerateBindingFn } from "./types";
import { BindLanguage } from "../";
import * as WrapBindgen from "./wrap-bindgen";
import * as Golang from "./golang";

export { Golang };
export * from "./types";
export * from "./utils";

export function getGenerateBindingFn(
  bindLanguage: BindLanguage
): GenerateBindingFn {
  switch (bindLanguage) {
    case "wrap-as":
      return WrapBindgen.getEmbeddedGenerateBindingFn("wrap-assemblyscript");
    case "wrap-rs":
      return WrapBindgen.getEmbeddedGenerateBindingFn("wrap-rust");
    case "wrap-go":
      return Golang.Wasm.generateBinding;
    case "wrap-ts":
      return WrapBindgen.getEmbeddedGenerateBindingFn("wrap-typescript");
    case "plugin-ts":
      return WrapBindgen.getEmbeddedGenerateBindingFn("plugin-typescript");
    case "plugin-rs":
      return WrapBindgen.getEmbeddedGenerateBindingFn("plugin-rust");
    case "plugin-py":
      return WrapBindgen.getEmbeddedGenerateBindingFn("plugin-python");
    case "plugin-kt":
      return WrapBindgen.getEmbeddedGenerateBindingFn("plugin-kotlin");
    case "plugin-swift":
      return WrapBindgen.getEmbeddedGenerateBindingFn("plugin-swift");
    case "app-ts":
      return WrapBindgen.getEmbeddedGenerateBindingFn("app-typescript");
    case "app-py":
      return WrapBindgen.getEmbeddedGenerateBindingFn("app-python");
    case "app-rs":
      return WrapBindgen.getEmbeddedGenerateBindingFn("app-rust");
    case "app-swift":
      return WrapBindgen.getEmbeddedGenerateBindingFn("app-swift");
    case "app-kt":
      return WrapBindgen.getEmbeddedGenerateBindingFn("app-kotlin");
    default:
      throw Error(`Error: Language binding unsupported - ${bindLanguage}`);
  }
}
