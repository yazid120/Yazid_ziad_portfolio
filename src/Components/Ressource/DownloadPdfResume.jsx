import React from "react";
import pdfDocument from "../../../public/assets/pdf/Mohamed_Yazid_Ziad_CV_English.pdf";

function DownloadResume() {
    return (
        <>
            <a href={pdfDocument}
                download="Mohamed_Yazid_Ziad_CV_English.pdf"
                target="_blank"
                rel="noreferrer">
                <button className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded">
                    Download Resume
                </button>
            </a>
        </>
    );
}

export default DownloadResume;
