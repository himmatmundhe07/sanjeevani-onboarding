import { STEPS } from '@/types/registration';
import { Check } from 'lucide-react';
import sanjeevaniLogo from '@/assets/sanjeevani-logo.png';

interface RegistrationSidebarProps {
  currentStep: number;
}

const RegistrationSidebar = ({ currentStep }: RegistrationSidebarProps) => {
  return (
    <aside className="hidden lg:flex flex-col w-80 min-h-screen bg-[hsl(var(--sidebar-background))] text-[hsl(var(--sidebar-foreground))] p-8 fixed left-0 top-0">
      <div className="mb-10">
        <img src={sanjeevaniLogo} alt="Sanjeevani Logo" className="w-16 h-16 mb-4 rounded-xl bg-white/10 p-1" />
        <h1 className="font-heading text-2xl font-bold tracking-tight text-white">Sanjeevani</h1>
        <p className="text-sm mt-1 opacity-80">Building India's Emergency Health Backbone</p>
      </div>

      <nav className="flex-1">
        <ul className="space-y-2">
          {STEPS.map((step) => {
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;
            return (
              <li key={step.number}>
                <div
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 transition-colors ${
                    isActive
                      ? 'bg-[hsl(var(--sidebar-accent))] text-white'
                      : isCompleted
                      ? 'text-white/80'
                      : 'text-white/40'
                  }`}
                >
                  <span
                    className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold shrink-0 ${
                      isCompleted
                        ? 'bg-saffron text-white'
                        : isActive
                        ? 'bg-white text-primary'
                        : 'bg-white/10 text-white/50'
                    }`}
                  >
                    {isCompleted ? <Check className="w-4 h-4" /> : step.number}
                  </span>
                  <div>
                    <p className="text-sm font-semibold leading-tight">{step.title}</p>
                    <p className="text-xs opacity-70">{step.description}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto pt-6 border-t border-white/10">
        <p className="text-xs opacity-50">© 2026 Sanjeevani Health Infra</p>
      </div>
    </aside>
  );
};

export default RegistrationSidebar;
