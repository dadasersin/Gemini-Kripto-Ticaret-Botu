import React from 'react';
import { DangerIcon } from './icons';

const ModeBanner: React.FC = () => {
    return (
        <div className="bg-danger/80 text-white text-center p-2 flex items-center justify-center text-sm font-bold sticky top-0 z-20">
            <DangerIcon />
            <span className="ml-2">DİKKAT: Gerçek işlem modundasınız. Bu modda yapılan işlemler gerçek piyasa koşullarını simüle eder.</span>
        </div>
    );
};

export default ModeBanner;
