// type InputProps = {
//   label: string;
//   name: string;
//   type?: string;
//   value: string;
//   onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
//   placeholder?: string;
//   required?: boolean;
// };

// //This component creates a labeled input field.
// //label: visible text above the field.
// // name: identifies the field.
// // type: for example, text, email, or password.
// // value: the current text typed by the user.
// // onChange: updates React state when the user types.
// // placeholder: hint text inside the empty field.
// // required: marks the field as required for HTML form validation.
// export default function Input({label, name, type = "text", value, onChange, placeholder, required = false,}: InputProps) {
//   return (
//     <div className="flex flex-col gap-1">
//       <label htmlFor={name} className="text-sm font-medium text-gray-700">
//         {label}
//       </label>

//       <input id={name} name={name} type={type} value={value} onChange={onChange} placeholder={placeholder} required={required}
//         className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
//       />
//     </div>
//   );
// }