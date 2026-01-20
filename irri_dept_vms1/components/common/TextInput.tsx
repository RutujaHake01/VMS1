import React from 'react';
import { Input, Label, InputProps } from '@fluentui/react-components';

interface CustomTextInputProps extends Omit<InputProps, 'value' | 'onChange'> {
    label: string;
    helperText?: string;
    value: string | number;
    onChange: React.ChangeEventHandler<HTMLInputElement>;
}

const TextInput: React.FC<CustomTextInputProps> = ({ label, helperText, ...props }) => {
    return (
        <div className="flex flex-col w-full">
            <Label size="small" className="text-neutral-600 dark:text-neutral-300 mb-1">{label}</Label>
            <Input
                appearance="filled-lighter"
                className="rounded-t-lg"
                {...props}
            />
             {helperText && <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 px-1">{helperText}</p>}
        </div>
    );
};

export default TextInput;