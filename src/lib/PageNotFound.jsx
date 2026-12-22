import { useLocation } from 'react-router-dom';


export default function PageNotFound({}) {
    const location = useLocation();
    const pageName = location.pathname.substring(1);
    
    return (
        <div className="x-page min-h-screen flex items-center justify-center p-6 bg-parchment">
            <div className="max-w-md w-full">
                <div className="text-center space-y-6">
                    {/* 404 Error Code */}
                    <div className="space-y-2">
                        <h1 className="x-title font-heading text-7xl font-light text-lead/50">404</h1>
                        <div className="x-rule h-0.5 w-16 bg-border mx-auto"></div>
                    </div>
                    
                    {/* Main Message */}
                    <div className="space-y-3">
                        <h2 className="font-heading text-2xl font-medium text-ink">
                            Page Not Found
                        </h2>
                        <p className="text-lead leading-relaxed">
                            The page <span className="font-medium text-ink">"{pageName}"</span> could not be found in this application.
                        </p>
                    </div>
                                        
                    {/* Action Button */}
                    <div className="pt-6">
                        <button 
                            onClick={() => window.location.href = '/'} 
                            className="inline-flex items-center px-4 py-2 x-chip text-sm font-medium text-ink bg-card border border-border rounded-lg hover:border-ink/40 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            Go Home
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}