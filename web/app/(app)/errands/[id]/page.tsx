import { Suspense } from "react";
import ErrandDetails from "./ErrandDetails";

export default function ErrandPage(){
    return (
        <Suspense fallback={<p className="lead">Loading errand...</p>}>
            <ErrandDetails />
        </Suspense>
    );
}