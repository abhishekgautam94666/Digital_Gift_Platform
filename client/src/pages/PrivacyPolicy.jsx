
function PrivacyPolicy() {
    return (
        <main className="min-h-screen bg-background px-6 py-12 md:px-16">
            <div className="mx-auto max-w-4xl">

                <h1 className="text-3xl md:text-4xl font-bold text-secondary">
                    Privacy Policy
                </h1>

                <p className="mt-3 text-sm text-muted-text">
                    Last Updated: November 25, 2026
                </p>

                <p className="mt-6 leading-7 text-muted-text">
                    Welcome to MadeWithLove. Your privacy is important to us.
                    This Privacy Policy explains how we collect, use, store and
                    protect your personal information when you visit or use our
                    website and personalized digital gift services.
                </p>

                <section className="mt-10 space-y-8 text-secondary">

                    <div>
                        <h2 className="text-xl font-semibold">1. Information We Collect</h2>
                        <p className="mt-3 leading-7 text-muted-text">
                            We may collect the following information when you use
                            MadeWithLove:
                        </p>
                        <ul className="mt-3 list-disc pl-6 space-y-2 text-muted-text">
                            <li>Name, email address and account information.</li>
                            <li>Photos and personalized content uploaded to create gifts.</li>
                            <li>Gift details and customization information.</li>
                            <li>Order, transaction and payment status information.</li>
                            <li>Technical information such as browser type, device and usage data.</li>
                        </ul>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold">2. How We Use Your Information</h2>
                        <p className="mt-3 leading-7 text-muted-text">
                            We use your information to:
                        </p>
                        <ul className="mt-3 list-disc pl-6 space-y-2 text-muted-text">
                            <li>Create and manage your account.</li>
                            <li>Personalize and deliver your digital gifts.</li>
                            <li>Process payments and manage orders.</li>
                            <li>Provide customer support.</li>
                            <li>Improve our website, services and user experience.</li>
                            <li>Protect our platform against fraud and unauthorized activity.</li>
                        </ul>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold">3. Photos and Uploaded Content</h2>
                        <p className="mt-3 leading-7 text-muted-text">
                            You may upload photos and other content to personalize your
                            digital gifts. These files are processed using our image
                            storage service, Cloudinary, to help create and display your gifts.
                        </p>
                        <p className="mt-3 leading-7 text-muted-text">
                            Please upload only content that you have permission to use.
                            Avoid uploading sensitive personal information.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold">4. Payments</h2>
                        <p className="mt-3 leading-7 text-muted-text">
                            Payments on MadeWithLove are processed through Razorpay.
                            We receive relevant transaction details, such as payment
                            status and order information, to manage your purchases.
                            Payment processing is subject to Razorpay's own terms
                            and privacy policy.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold">5. Sharing of Information</h2>
                        <p className="mt-3 leading-7 text-muted-text">
                            We may share relevant information with service providers
                            that help us operate our platform, including payment
                            processing and image storage providers. We do not sell
                            your personal information to third parties.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold">6. Gift Links and Expiry</h2>
                        <p className="mt-3 leading-7 text-muted-text">
                            Paid digital gift links are designed to remain active for
                            30 days after successful payment. After expiry, the gift
                            link will no longer be available for normal access.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold">7. Data Security</h2>
                        <p className="mt-3 leading-7 text-muted-text">
                            We take reasonable technical and organizational measures
                            to protect your information from unauthorized access,
                            misuse, alteration or disclosure. However, no online
                            platform can guarantee absolute security.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold">8. Your Privacy Rights</h2>
                        <p className="mt-3 leading-7 text-muted-text">
                            Subject to applicable laws, you may request access to,
                            correction of or deletion of your personal information.
                            You may contact us to make a privacy-related request.
                            Some information may need to be retained where required
                            by law or for legitimate business purposes.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold">9. Third-Party Services</h2>
                        <p className="mt-3 leading-7 text-muted-text">
                            Our website may use third-party services such as Razorpay
                            and Cloudinary. Their handling of your information is
                            governed by their respective privacy policies.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold">10. Changes to This Policy</h2>
                        <p className="mt-3 leading-7 text-muted-text">
                            We may update this Privacy Policy from time to time.
                            Any changes will be published on this page with an
                            updated revision date.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold">11. Contact Us</h2>
                        <p className="mt-3 leading-7 text-muted-text">
                            If you have questions about this Privacy Policy or
                            your personal information, contact us at:
                        </p>
                        <p className="mt-3 text-primary font-medium">
                            gautamabhishek27220@gmail.com
                        </p>
                    </div>

                </section>

                <div className="mt-12 border-t border-border pt-6">
                    <p className="text-sm text-muted-text">
                        © {new Date().getFullYear()} MadeWithLove. All rights reserved.
                    </p>
                </div>

            </div>
        </main>
    );
}

export default PrivacyPolicy;
