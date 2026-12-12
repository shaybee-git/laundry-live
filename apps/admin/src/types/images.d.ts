// Metro turns image imports into asset ids.
declare module '*.png' {
  const asset: number;
  export default asset;
}
