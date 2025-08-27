export default function BasicLayout({ children }) {
    return (
        <div className="min-h-screen bg-gray-50 0 sm:items-top py-4 sm:pt-0">
            { children }
        </div>
    );
}