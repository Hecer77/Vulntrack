import React, { createContext, useContext, useState, useEffect } from "react";
import { translations } from "../i18n/translations";

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [lang, setLang] = useState(() => {
        return localStorage.getItem("vulntrack_lang") || "az";
    });

    const changeLanguage = (newLang) => {
        setLang(newLang);
        localStorage.setItem("vulntrack_lang", newLang);
    };

    const t = (key) => {
        return translations[lang]?.[key] || translations["az"]?.[key] || key;
    };

    return (
        <LanguageContext.Provider value={{ lang, changeLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useTranslation = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error("useTranslation must be used within a LanguageProvider");
    }
    return context;
};
