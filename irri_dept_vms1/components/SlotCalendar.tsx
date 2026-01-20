import React, { useState, useMemo, useEffect } from 'react';
import type { Language } from '../App';
import { Tooltip } from '@fluentui/react-components';

interface SlotCalendarProps {
    lang: Language;
    officeId: string;
    selectedDate: Date | null;
    selectedTimeSlot: string;
    onDateChange: (date: Date) => void;
    onTimeSlotChange: (time: string) => void;
}

const content = {
    en: {
        selectDate: "Select a Date",
        selectTime: "Select an Available Time Slot",
        wait: "Expected wait",
        min: "min",
    },
    hi: {
        selectDate: "एक तारीख चुनें",
        selectTime: "एक उपलब्ध टाइम स्लॉट चुनें",
        wait: "अपेक्षित प्रतीक्षा",
        min: "मिनट",
    },
    mr: {
        selectDate: "तारीख निवडा",
        selectTime: "उपलब्ध वेळ स्लॉट निवडा",
        wait: "अपेक्षित प्रतीक्षा",
        min: "मिनिटे",
    }
};

interface ForecastSlot {
    time: string;
    queueLength: number;
    color: 'green' | 'amber' | 'red';
}

const fetchForecast = async (officeId: string, date: Date): Promise<ForecastSlot[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            const slots = Array.from({ length: 16 }, (_, i) => {
                const hour = 9 + Math.floor(i / 2);
                const minute = (i % 2) * 30;
                const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
                const queueLength = Math.floor(Math.random() * 20);
                let color: 'green' | 'amber' | 'red' = 'green';
                if (queueLength > 15) color = 'red';
                else if (queueLength > 5) color = 'amber';
                return { time, queueLength, color };
            });
            resolve(slots);
        }, 500);
    });
};

const SlotCalendar: React.FC<SlotCalendarProps> = ({ lang, officeId, selectedDate, selectedTimeSlot, onDateChange, onTimeSlotChange }) => {
    const t = content[lang];
    const [currentMonth, setCurrentMonth] = useState(selectedDate || new Date());
    const [forecast, setForecast] = useState<ForecastSlot[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (selectedDate) {
            setLoading(true);
            fetchForecast(officeId, selectedDate).then(data => {
                setForecast(data);
                setLoading(false);
            });
        }
    }, [selectedDate, officeId]);

    const daysInMonth = useMemo(() => {
        const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
        const days = [];
        while (date.getMonth() === currentMonth.getMonth()) {
            days.push(new Date(date));
            date.setDate(date.getDate() + 1);
        }
        return days;
    }, [currentMonth]);

    const firstDayOfMonth = useMemo(() => new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay(), [currentMonth]);
    const today = new Date();
    today.setHours(0,0,0,0);

    // Ensure we use a valid locale for Marathi if needed, though 'mr' is standard.
    const dateLocale = lang === 'mr' ? 'mr-IN' : (lang === 'hi' ? 'hi-IN' : 'en-US');

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
                <h3 className="text-lg font-semibold mb-4 text-center">{t.selectDate}</h3>
                <div className="p-4 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                        <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className="p-2 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-700">&lt;</button>
                        <div className="font-bold">{currentMonth.toLocaleString(dateLocale, { month: 'long', year: 'numeric' })}</div>
                        <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className="p-2 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-700">&gt;</button>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center text-xs">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day} className="font-bold">{day}</div>)}
                        {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`empty-${i}`}></div>)}
                        {daysInMonth.map(day => {
                            const isSelected = selectedDate?.toDateString() === day.toDateString();
                            const isPast = day < today;
                            return (
                                <button key={day.toString()} onClick={() => !isPast && onDateChange(day)} disabled={isPast} className={`p-2 rounded-full text-center ${isSelected ? 'bg-secondary text-white' : ''} ${isPast ? 'text-neutral-400 cursor-not-allowed' : 'hover:bg-secondary/20'}`}>
                                    {day.getDate()}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
            <div>
                <h3 className="text-lg font-semibold mb-4 text-center">{t.selectTime}</h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {loading ? Array.from({length: 12}).map((_, i) => <div key={i} className="h-10 bg-neutral-200 dark:bg-neutral-700 rounded-lg animate-pulse"></div>) :
                    forecast.map(({ time, color, queueLength }) => {
                        const isSelected = selectedTimeSlot === time;
                        const isFull = color === 'red';
                        let statusClasses = '';
                        if (isFull) statusClasses = 'bg-error/20 text-error/80 cursor-not-allowed';
                        else if (color === 'amber') statusClasses = 'bg-yellow-400/20 hover:bg-yellow-400/40 text-yellow-800 dark:text-yellow-300';
                        else statusClasses = 'bg-success/20 hover:bg-success/40 text-green-800 dark:text-green-300';
                        if (isSelected) statusClasses = 'bg-secondary text-white font-bold ring-2 ring-offset-2 ring-secondary dark:ring-offset-neutral-900';
                        
                        return (
                             <Tooltip content={`${t.wait} ~${Math.round(queueLength * 0.8)} ${t.min}`} relationship="label" key={time}>
                                <button onClick={() => !isFull && onTimeSlotChange(time)} disabled={isFull} className={`p-2 rounded-lg text-sm font-mono transition-colors duration-200 disabled:opacity-50 ${statusClasses}`}>
                                    {time}
                                </button>
                            </Tooltip>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default SlotCalendar;