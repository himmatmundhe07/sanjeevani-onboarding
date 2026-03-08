import { STEPS } from '@/types/registration';
import { Check } from 'lucide-react';
import sanjeevaniLogo from '@/assets/sanjeevani-logo.png';

interface RegistrationSidebarProps {
  currentStep: number;
}

const RegistrationSidebar = ({ currentStep }: RegistrationSidebarProps) => {
  return (
    <aside className="hidden lg:flex flex-col w-80 min-h-screen fixed left-0 top-0 bg-primary text-primary-foreground jaali-pattern dot-grid">
      {/* Mehraab arch decorative edge */}
      <div className="absolute right-0 top-0 bottom-0 w-4 overflow-hidden">
        <svg viewBox="0 0 16 100" preserveAspectRatio="none" className="h-full w-full" fill="hsl(var(--background))">
          <path d="M16 0 C8 10, 0 20, 0 30 C0 40, 8 45, 8 50 C8 55, 0 60, 0 70 C0 80, 8 90, 16 100 L16 0Z" />
        </svg>
      </div>

      <div className="relative z-10 flex flex-col h-full p-8">
        <div className="mb-10">
          <img src={sanjeevaniLogo} alt="Sanjeevani Logo" className="w-14 h-14 mb-4 rounded-xl" />
          <h1 className="font-heading text-2xl font-bold tracking-tight">Sanjeevani</h1>
          <p className="text-sm mt-1.5 opacity-70 italic font-heading">
            Building India's Emergency Health Backbone
          </p>
        </div>

        <nav className="flex-1">
          <ul className="space-y-1.5">
            {STEPS.map((step) => {
              const isActive = currentStep === step.number;
              const isCompleted = currentStep > step.number;
              return (
                <li key={step.number}>
                  <div
                    className={`flex items-center gap-3 rounded-lg px-4 py-3 transition-all shimmer-hover ${
                      isActive
                        ? 'bg-sidebar-accent'
                        : ''
                    }`}
                  >
                    <span
                      className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold shrink-0 transition-all ${
                        isCompleted
                          ? 'bg-gold text-gold-foreground'
                          : isActive
                          ? 'bg-gold text-gold-foreground shadow-lg'
                          : 'bg-sidebar-accent text-primary-foreground/50'
                      }`}
                      style={isCompleted || isActive ? {
                        boxShadow: '0 0 12px hsl(var(--gold) / 0.4)'
                      } : undefined}
                    >
                      {isCompleted ? <Check className="w-4 h-4" /> : step.number}
                    </span>
                    <div>
                      <p className={`text-sm font-semibold leading-tight ${
                        isActive || isCompleted ? 'text-primary-foreground' : 'text-primary-foreground/40'
                      }`}>{step.title}</p>
                      <p className={`text-xs ${
                        isActive ? 'text-primary-foreground/70' : 'text-primary-foreground/30'
                      }`}>{step.description}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto pt-6 border-t border-sidebar-border">
          <p className="text-xs text-primary-foreground/40 font-heading italic text-center">
            "Powered by Sanjeevani"
          </p>
          <p className="text-[10px] text-primary-foreground/25 text-center mt-1">
            © 2026 Sanjeevani Health Infra
          </p>
        </div>
      </div>
    </aside>
  );
};

export default RegistrationSidebar;
