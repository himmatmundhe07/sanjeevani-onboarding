import RegistrationSidebar from '@/components/registration/RegistrationSidebar';
import ProgressBar from '@/components/registration/ProgressBar';
import StepBasicInfo from '@/components/registration/StepBasicInfo';
import StepLocation from '@/components/registration/StepLocation';
import StepInfrastructure from '@/components/registration/StepInfrastructure';
import StepSpecializations from '@/components/registration/StepSpecializations';
import StepAdminAccount from '@/components/registration/StepAdminAccount';
import SuccessScreen from '@/components/registration/SuccessScreen';
import { useRegistrationForm } from '@/hooks/useRegistrationForm';
import { STEPS } from '@/types/registration';
import { ArrowLeft, ArrowRight, Send } from 'lucide-react';
import sanjeevaniLogo from '@/assets/sanjeevani-logo.png';

const Index = () => {
  const { step, formData, errors, submitted, updateForm, next, back, submit } = useRegistrationForm();

  const renderStep = () => {
    switch (step) {
      case 1: return <StepBasicInfo data={formData} onChange={updateForm} errors={errors} />;
      case 2: return <StepLocation data={formData} onChange={updateForm} errors={errors} />;
      case 3: return <StepInfrastructure data={formData} onChange={updateForm} errors={errors} />;
      case 4: return <StepSpecializations data={formData} onChange={updateForm} errors={errors} />;
      case 5: return <StepAdminAccount data={formData} onChange={updateForm} errors={errors} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen flex">
      <RegistrationSidebar currentStep={step} />

      <main className="flex-1 lg:ml-80">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center gap-3 p-4 border-b border-border bg-card">
          <img src={sanjeevaniLogo} alt="Sanjeevani" className="w-10 h-10 rounded-lg" />
          <div>
            <h1 className="font-heading text-lg font-bold text-foreground">Sanjeevani</h1>
            <p className="text-xs text-muted-foreground">Hospital Registration</p>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {submitted ? (
            <SuccessScreen />
          ) : (
            <>
              <div className="mb-2">
                <h1 className="font-heading text-2xl sm:text-3xl font-bold text-foreground">
                  Register Your Hospital
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Join India's emergency health network. Fill in your hospital details below.
                </p>
              </div>

              <ProgressBar currentStep={step} />

              <form onSubmit={(e) => e.preventDefault()}>
                {renderStep()}

                <div className="flex items-center justify-between mt-6 pb-8">
                  {step > 1 ? (
                    <button type="button" onClick={back} className="btn-outline">
                      <ArrowLeft className="w-4 h-4" /> Back
                    </button>
                  ) : (
                    <div />
                  )}

                  {step < STEPS.length ? (
                    <button type="button" onClick={next} className="btn-primary">
                      Next <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button type="button" onClick={submit} className="btn-secondary">
                      <Send className="w-4 h-4" /> Submit Registration
                    </button>
                  )}
                </div>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Index;
