// SVG-filer läses in som rå XML via babel-plugin-inline-import.
declare module "*.svg" {
  const content: string;
  export default content;
}
