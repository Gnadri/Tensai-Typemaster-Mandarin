// The desktop app only uses these standard SVG elements. Let the browser draw
// them directly instead of shipping the React Native SVG compatibility layer.
import React from 'react';

export default function Svg(props: React.SVGProps<SVGSVGElement>) {
  return <svg xmlns="http://www.w3.org/2000/svg" {...props} />;
}
export const Circle = (props: React.SVGProps<SVGCircleElement>) => <circle {...props} />;
export const Line = (props: React.SVGProps<SVGLineElement>) => <line {...props} />;
export const Path = (props: React.SVGProps<SVGPathElement>) => <path {...props} />;
export const Polyline = (props: React.SVGProps<SVGPolylineElement>) => <polyline {...props} />;
export const Text = (props: React.SVGProps<SVGTextElement>) => <text {...props} />;
