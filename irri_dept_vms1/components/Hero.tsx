import React from 'react';
import type { Language } from '../App';

interface HeroProps {
    lang: Language;
    onBookAppointment: () => void;
    onTrackStatus: () => void;
}

const content = {
    en: {
        title: 'Irrigation Department VMS',
        tagline1: 'Secure Visitor Management System',
        tagline2: 'Irrigation Department',
        bookAppointment: 'Book Appointment',
        trackStatus: 'Track Status',
    },
    hi: {
        title: 'सिंचाई विभाग वीएमएस',
        tagline1: 'सुरक्षित आगंतुक प्रबंधन प्रणाली',
        tagline2: 'सिंचाई विभाग',
        bookAppointment: 'अपॉइंटमेंट बुक करें',
        trackStatus: 'स्थिति ट्रैक करें',
    },
    mr: {
        title: 'जलसंपदा विभाग वीएमएस',
        tagline1: 'सुरक्षित अतिथी व्यवस्थापन प्रणाली',
        tagline2: 'जलसंपदा विभाग',
        bookAppointment: 'अपॉइंटमेंट बुक करा',
        trackStatus: 'स्थिती ट्रॅक करा',
    },
};

const Hero: React.FC<HeroProps> = ({ lang, onBookAppointment, onTrackStatus }) => {
    return (
        // UPDATED: bg-transparent allows the body radial gradient to show through
        <section className="bg-transparent py-20 md:py-32">
            <div className="container mx-auto px-6 md:px-8 text-center">
                <h1 className="font-heading text-4xl md:text-6xl font-bold text-primary dark:text-white leading-tight">
                    {content[lang].tagline1}
                </h1>
                <p className="font-body text-xl md:text-2xl mt-4 text-neutral-700 dark:text-neutral-300">
                    {content[lang].tagline2}
                </p>
                <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4">
                    <button 
                        onClick={onBookAppointment}
                        // Uses bg-secondary (Teal)
                        className="w-full sm:w-auto bg-secondary hover:bg-opacity-90 text-white font-bold text-sm py-3 px-8 rounded-lg shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-secondary/50" style={{height: '40px'}}>
                        {content[lang].bookAppointment}
                    </button>
                    <button 
                        onClick={onTrackStatus}
                        // Uses border-primary (Dark Teal)
                        className="w-full sm:w-auto bg-transparent border-2 border-primary text-primary dark:text-white dark:border-white hover:bg-primary hover:text-white dark:hover:bg-white dark:hover:text-primary font-bold text-sm py-3 px-8 rounded-lg transition-all duration-300" style={{height: '40px'}}>
                        {content[lang].trackStatus}
                    </button>
                </div>
            </div>
        </section>
    );
};

export default Hero;