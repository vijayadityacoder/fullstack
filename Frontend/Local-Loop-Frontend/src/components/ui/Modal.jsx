import React from "react";

const sizeMap = {
  sm: "max-w-md",
  md: "max-w-2xl",
  lg: "max-w-4xl",
};

const Modal = ({
  open,
  onClose,
  title,
  children,
  footer,
  size = "md",
  bodyClassName = "",
}) => {
  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6 overflow-y-auto">
      <div
        className={`glass-card relative w-full ${
          sizeMap[size] || sizeMap.md
        } bg-white p-6`}
      >
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-xl font-semibold text-slate-900">{title}</h3>
          <button
            aria-label="Close"
            className="rounded-full bg-slate-100 p-2 text-slate-500 transition hover:bg-slate-200"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className={`mt-4 ${bodyClassName}`}>{children}</div>

        {footer && <div className="mt-6 flex justify-end gap-3">{footer}</div>}
      </div>
    </div>
  );
};

export default Modal;
