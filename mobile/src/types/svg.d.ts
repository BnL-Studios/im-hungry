// SVG files are loaded as raw XML via babel-plugin-inline-import.
declare module "*.svg" {
  const content: string;
  export default content;
}
