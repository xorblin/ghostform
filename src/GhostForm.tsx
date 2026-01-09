import React, { FormEvent, useState } from "react";

export type PortfolioFormProps = {
    formId: string;
    formKey?: string;
    endpoint?: string;
    onSuccess?: () => void;
    onError?: (error: Error) => void;
    children: React.ReactNode;
};

export const PortfolioForm: React.FC<PortfolioFormProps> = ({
    formId,
    formKey,
    endpoint = "https://api.ghostform.app.com/v1",
    onSuccess,
    onError,
    children,
}) => {
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        try {
            const formData = new FormData(e.currentTarget);
            const data: Record<string, any> = {};

            formData.forEach((value, key) => {
                if (!key.startsWith("_")) data[key] = value;
            });

            const res = await fetch(`${endpoint}/forms/${formId}/submit`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(formKey && { "X-Form-Key": formKey }),
                },
                body: JSON.stringify({
                    data,
                    meta: {
                        page: window.location.href,
                        referrer: document.referrer,
                    },
                }),
            });

            if (!res.ok) throw new Error("Form submission failed");

            e.currentTarget.reset();
            onSuccess?.();
        } catch (err: any) {
            onError?.(err);
        } finally {
            setLoading(false);
        }
    };

    return <form onSubmit={handleSubmit}>{children}</form>;
};
