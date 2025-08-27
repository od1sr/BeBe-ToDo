import { useRef, useEffect, useLayoutEffect } from "react";
import { CheckIcon, XMarkIcon } from "@heroicons/react/24/solid";

function TitleInput({ data, item, setData, submit, placeholder, className }){
    
    const textareaRef = useRef(null);
    setupAutoExpand(textareaRef, data[item]);
    
    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault(); // prevent newline
            submit?.();
            textareaRef.current.blur();
        }
    };

    return <textarea 
        ref={textareaRef} 
        className={ 
            "text-3xl font-semibold text-gray-800 w-full border-none focus:ring-0 resize-none overflow-hidden leading-tight " + (className ?? "") }
        placeholder={ placeholder ?? "Введите заголовок" }
        value={data[item]}
        onChange={(e) => setData(item, e.target.value)}
        onKeyDown={handleKeyDown} // prevent newline
        rows={1} // starts as single-line
    />;
}

function setupAutoExpand(textareaRef, data) {
    const autoExpand = () => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto"; // reset
            textareaRef.current.style.height = textareaRef.current.scrollHeight + "px"; // adjust
        }
    };
    
    // Auto-expand height on text change
    useLayoutEffect(autoExpand, [data]);   
    // On initial render
    useLayoutEffect(autoExpand, []);
}

function TextInput({ data, item, setData, submit, placeholder, isDirty, reset }){

    const textareaRef = useRef(null);
    const saveButtonRef = useRef(null);
    const cancelButtonRef = useRef(null);

    setupAutoExpand(textareaRef, data[item]);
    const onButtonClick = (method, item) => {
        method?.(item);
        textareaRef.current.blur();
    }

    return <div>
        <textarea 
            ref={textareaRef} 
            className="text-lg w-full text-gray-800 border-none focus:ring-0 focus:bg-slate-100 resize-none overflow-hidden leading-tight"
            placeholder={ placeholder ?? "Введите текст" }
            value={data[item]}
            onChange={(e) => setData(item, e.target.value)}
        />
        {
            isDirty &&
            <div className="flex justify-end gap-2">
                <button className="mt-2 flex-end" 
                    ref={saveButtonRef}
                    onClick={() => {
                        onButtonClick(submit);   
                    }}
                >
                    <CheckIcon className="w-5 h-5" />
                </button>

                <button className="mt-2 lex-end" 
                    ref={cancelButtonRef}
                    onClick={() => {
                        onButtonClick(reset, item);
                    }}
                >
                    <XMarkIcon className="w-5 h-5" />
                </button>
            </div>
        }
    </div>;
}

export { TitleInput, TextInput };