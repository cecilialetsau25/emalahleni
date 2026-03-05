import React, { useState, useEffect, useRef } from 'react';

// Button
export const Button = ({ children, className, variant = 'primary', size = 'default', ...props }) => {
    const variants = {
        primary: 'bg-slate-900 text-white hover:bg-slate-800',
        outline: 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-700',
        ghost: 'hover:bg-slate-100 text-slate-600',
        destructive: 'bg-red-600 text-white hover:bg-red-700',
    };
    const sizes = {
        default: 'px-4 py-2',
        sm: 'px-3 py-1.5 text-xs font-bold',
        lg: 'px-6 py-3 text-base font-bold',
        icon: 'p-2',
    };
    return (
        <button
            className={`inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:opacity-50 ${variants[variant] || variants.primary} ${sizes[size] || sizes.default} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
};

// Input
export const Input = ({ className, ...props }) => (
    <input
        className={`flex h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        {...props}
    />
);

// Label
export const Label = ({ children, className, ...props }) => (
    <label
        className={`text-sm font-bold leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}
        {...props}
    >
        {children}
    </label>
);

// Radio Group
export const RadioGroup = ({ children, value, onValueChange, className }) => {
    return (
        <div className={`grid gap-2 ${className}`}>
            {React.Children.map(children, child =>
                React.isValidElement(child) ? React.cloneElement(child, {
                    selectedValue: value,
                    onSelect: onValueChange
                }) : child
            )}
        </div>
    );
};

export const RadioGroupItem = ({ value, selectedValue, onSelect, className }) => {
    const isSelected = value === selectedValue;
    return (
        <div
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'border-slate-900' : 'border-slate-300'}`}
            onClick={() => onSelect(value)}
        >
            {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-slate-900 animate-in zoom-in-50 duration-200" />}
        </div>
    );
};

// Alert
export const Alert = ({ children, variant = 'default', className }) => {
    const variants = {
        default: 'bg-slate-50 text-slate-900 border-slate-200',
        destructive: 'bg-red-50 text-red-900 border-red-200',
    };
    return (
        <div className={`relative w-full rounded-xl border p-4 [&>svg~*]:pl-7 [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground ${variants[variant]} ${className}`}>
            {children}
        </div>
    );
};

export const AlertDescription = ({ children, className }) => (
    <div className={`text-sm [&_p]:leading-relaxed ${className}`}>{children}</div>
);

export const AlertTitle = ({ children, className }) => (
    <h5 className={`mb-1 font-bold leading-none tracking-tight ${className}`}>{children}</h5>
);

// Select (Simplified)
export const Select = ({ children, value, onValueChange, placeholder }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative group w-full" ref={containerRef}>
            <div
                onClick={() => setIsOpen(!isOpen)}
                className="flex h-12 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:outline-none ring-offset-white cursor-pointer"
            >
                <span className={!value ? 'text-slate-400' : 'text-slate-950 font-medium'}>
                    {value ? React.Children.toArray(children).find(child => child.props.value === value)?.props.children : placeholder}
                </span>
                <span className="ml-2">▼</span>
            </div>
            {isOpen && (
                <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none">
                    {React.Children.map(children, child =>
                        React.isValidElement(child) ? React.cloneElement(child, {
                            onClick: () => {
                                onValueChange(child.props.value);
                                setIsOpen(false);
                            }
                        }) : child
                    )}
                </div>
            )}
        </div>
    );
};

export const SelectTrigger = ({ children }) => <>{children}</>;
export const SelectValue = ({ placeholder }) => <>{placeholder}</>;
export const SelectContent = ({ children }) => <>{children}</>;
export const SelectItem = ({ children, onClick }) => (
    <div
        className="relative flex w-full cursor-default select-none items-center rounded-lg py-2 px-3 text-sm outline-none hover:bg-slate-100 transition-colors cursor-pointer"
        onClick={onClick}
    >
        {children}
    </div>
);

// Card
export const Card = ({ children, className }) => (
    <div className={`rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm ${className}`}>
        {children}
    </div>
);

export const CardHeader = ({ children, className }) => (
    <div className={`flex flex-col space-y-1.5 p-6 ${className}`}>{children}</div>
);

export const CardTitle = ({ children, className }) => (
    <h3 className={`text-lg font-bold leading-none tracking-tight ${className}`}>{children}</h3>
);

export const CardDescription = ({ children, className }) => (
    <p className={`text-sm text-slate-500 font-medium ${className}`}>{children}</p>
);

export const CardContent = ({ children, className }) => (
    <div className={`p-6 pt-0 ${className}`}>
        {children}
    </div>
);

// Badge
export const Badge = ({ children, className }) => (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold border border-transparent transition-colors uppercase tracking-wider ${className}`}>
        {children}
    </span>
);

// Tabs
export const Tabs = ({ children, value, onValueChange, defaultValue }) => {
    const [internalValue, setInternalValue] = useState(defaultValue || value);
    const activeValue = value !== undefined ? value : internalValue;
    const handleValueChange = onValueChange || setInternalValue;

    return <div className="w-full">{React.Children.map(children, child =>
        React.isValidElement(child) ? React.cloneElement(child, { activeValue, onValueChange: handleValueChange }) : child
    )}</div>;
};

export const TabsList = ({ children, className, activeValue, onValueChange }) => (
    <div className={`inline-flex h-10 items-center justify-center rounded-md bg-slate-100 p-1 text-slate-500 ${className}`}>
        {React.Children.map(children, child =>
            React.isValidElement(child) ? React.cloneElement(child, { active: activeValue === child.props.value, onClick: () => onValueChange(child.props.value) }) : child
        )}
    </div>
);

export const TabsTrigger = ({ children, className, active, onClick }) => (
    <button
        onClick={onClick}
        className={`inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-bold transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 ${active ? 'bg-white text-slate-950 shadow-sm' : 'hover:text-slate-700'} ${className}`}
    >
        {children}
    </button>
);

export const TabsContent = ({ children, value, activeValue, className }) => (
    activeValue === value ? <div className={`mt-2 ring-offset-white focus-visible:outline-none ${className}`}>{children}</div> : null
);

// Dropdown Menu
export const DropdownMenu = ({ children }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative inline-block text-left" ref={containerRef}>
            {React.Children.map(children, child =>
                React.isValidElement(child) ? React.cloneElement(child, { isOpen, setIsOpen }) : child
            )}
        </div>
    );
};

export const DropdownMenuTrigger = ({ children, asChild, isOpen, setIsOpen }) => {
    return React.cloneElement(children, { onClick: () => setIsOpen(!isOpen) });
};

export const DropdownMenuContent = ({ children, isOpen, setIsOpen, align = 'right' }) => {
    if (!isOpen) return null;
    const alignment = align === 'right' ? 'right-0' : 'left-0';
    return (
        <div className={`absolute ${alignment} mt-2 w-56 origin-top-right rounded-xl bg-white shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none z-50 p-1`}>
            <div className="py-1" role="none">
                {React.Children.map(children, child =>
                    React.isValidElement(child) ? React.cloneElement(child, {
                        onClick: () => {
                            if (child.props.onClick) child.props.onClick();
                            setIsOpen(false);
                        }
                    }) : child
                )}
            </div>
        </div>
    );
};

export const DropdownMenuItem = ({ children, onClick }) => (
    <button
        className="text-slate-700 group flex w-full items-center rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 hover:text-slate-900 transition-colors"
        onClick={onClick}
        role="menuitem"
    >
        {children}
    </button>
);

// Modal / Dialog
export const Modal = ({ isOpen, onClose, title, children, className }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
            <div className={`bg-white rounded-2xl shadow-2xl w-full max-w-lg my-8 ${className}`}>
                {title && (
                    <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg Transition-colors">✕</button>
                    </div>
                )}
                <div className="p-6">
                    {!title && (
                        <div className="flex justify-end mb-4 -mt-2 -mr-2">
                            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">✕</button>
                        </div>
                    )}
                    {children}
                </div>
            </div>
        </div>
    );
};

export const Dialog = ({ children, open, onOpenChange }) => (
    <Modal isOpen={open} onClose={() => onOpenChange(false)}>{children}</Modal>
);

export const DialogContent = ({ children, className }) => <div className={`space-y-4 ${className}`}>{children}</div>;
export const DialogHeader = ({ children, className }) => <div className={`mb-4 ${className}`}>{children}</div>;
export const DialogTitle = ({ children, className }) => <h2 className={`text-xl font-bold tracking-tight text-slate-900 ${className}`}>{children}</h2>;
export const DialogDescription = ({ children, className }) => <p className={`text-sm text-slate-500 font-bold ${className}`}>{children}</p>;

// Switch
export const Switch = ({ checked, onCheckedChange, disabled, className }) => (
    <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={`
      relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors 
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 
      disabled:cursor-not-allowed disabled:opacity-50
      ${checked ? 'bg-slate-900' : 'bg-slate-200'}
      ${className}
    `}
    >
        <span
            className={`
        pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform 
        ${checked ? 'translate-x-5' : 'translate-x-0'}
      `}
        />
    </button>
);

// AlertDialog
export const AlertDialog = ({ children, open, onOpenChange }) => (
    <Modal isOpen={open} onClose={() => onOpenChange(false)} className="max-w-md">{children}</Modal>
);

export const AlertDialogContent = ({ children }) => <div className="space-y-6">{children}</div>;
export const AlertDialogHeader = ({ children }) => <div className="space-y-2">{children}</div>;
export const AlertDialogTitle = ({ children }) => <h2 className="text-xl font-black text-slate-900 tracking-tight">{children}</h2>;
export const AlertDialogDescription = ({ children }) => <p className="text-sm text-slate-500 font-medium leading-relaxed">{children}</p>;
export const AlertDialogFooter = ({ children }) => <div className="flex justify-end gap-3 pt-4 border-t border-slate-50">{children}</div>;
export const AlertDialogAction = ({ children, onClick, className }) => (
    <Button onClick={onClick} className={`bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl px-6 ${className}`}>{children}</Button>
);
export const AlertDialogCancel = ({ children, onClick }) => (
    <Button variant="outline" onClick={onClick} className="rounded-xl px-6 font-bold border-slate-200">{children}</Button>
);
