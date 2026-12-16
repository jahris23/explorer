import { Button } from '@/app/components/shared/ui/button';
import { Card, CardBody } from '@/app/shared/ui/Card';

export function ErrorCard({
    retry,
    retryText,
    text,
    subtext,
}: {
    retry?: () => void;
    retryText?: string;
    text: string;
    subtext?: string;
}) {
    const buttonText = retryText || 'Try Again';
    return (
        <Card ui="dashkit">
            <CardBody ui="dashkit" className="text-center">
                {text}
                {retry && (
                    <>
                        <Button
                            type="button"
                            ui="dashkit"
                            variant="white"
                            className="mt-6 w-full md:ml-3 md:mt-0 md:w-auto"
                            onClick={retry}
                        >
                            {buttonText}
                        </Button>
                        {subtext && (
                            <div className="text-dk-gray-700">
                                <hr></hr>
                                {subtext}
                            </div>
                        )}
                    </>
                )}
            </CardBody>
        </Card>
    );
}
