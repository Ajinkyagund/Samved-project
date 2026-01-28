'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const MapComponent = dynamic(() => import('./MapComponent'), {
    ssr: false,
    loading: () => <Skeleton className="h-full w-full bg-slate-200" />,
});

export default MapComponent;
