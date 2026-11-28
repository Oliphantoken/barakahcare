// import { ReactNode } from "react";

// type CardProps = {
//   title?: string;
//   children: ReactNode;
// };

// // A reusable Card component for wrapping content such as login forms, errand details, and dashboard sections.
// // You put anything inside it.
// // title: optional heading at the top.
// // children: whatever content you place between the opening and closing tags.
// // ReactNode means the children can be text, HTML elements, other components, or a mixture of them.
// export default function Card({ title, children }: CardProps) {
//   return (
//     <section className="rounded-xl border border-gray-200 bg-red-100 p-6 shadow-sm">
//       {title && (
//         <h2 className="mb-4 text-lg font-semibold text-gray-900">
//           {title}
//         </h2>
//       )}

//       {children}
//     </section>
//   );
// }