// type ButtonProps = {
//   label: string;
//   onClick?: () => void;
//   type?: "button" | "submit";
//   disabled?: boolean;
// };

// // label: the text shown on the button.
// // onClick: an optional function that runs when clicked.
// // type: either button or submit; useful for forms.
// // disabled: makes the button unclickable.
// export default function Button({label, onClick, type = "button", disabled = false }:ButtonProps){
//     return (
//         <button type={type} onClick={onClick} disabled={disabled}
//             className="rounded-md bg-emerald-600 px-4 py-2 
//             font-medium text-white transition hover:bg-emerald-700
//             disabled:cursor-not-allowed disabled:opacity-50">
//         {label}
//         </button>
//   );
// }