
// function Footer() {
//   return (
//     <footer className="bg-secondary text-white px-6 md:px-16 py-10">

//       <h2 className="text-2xl font-bold">
//         made<span className="text-primary">with</span>love.
//       </h2>

//       <p className="text-white/60 text-sm mt-3">
//         Little surprises. Big feelings. Made with love.
//       </p>

//       <div className="border-t border-white/20 mt-8 pt-6 text-xs text-white/50">
//         © 2026 MadeWithLove. All rights reserved.
//       </div>

//     </footer>
//   )
// }

// export default Footer


import { FaInstagram, FaWhatsapp } from "react-icons/fa";
function Footer() {
  const whatsappNumber = "9896693510"; // Apna WhatsApp number add karo
  const instagramUsername = "madewith.official";

  const whatsappMessage = encodeURIComponent(
    "Hi MadeWithLove! I want to know more about your personalized digital gifts."
  );

  return (
    <footer className="bg-secondary text-white px-6 md:px-16 py-12">

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

        {/* Brand Section */}
        <div>
          <h2 className="text-2xl font-bold">
            made<span className="text-primary">with</span>love.
          </h2>

          <p className="text-white/60 text-sm mt-3 max-w-xs">
            Little surprises. Big feelings. Made with love.
          </p>

          <div className="flex items-center gap-5 mt-6">

            {/* WhatsApp Icon */}
            <a
              href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with us on WhatsApp"
              className="text-white/70 hover:text-[#25D366] transition-transform hover:scale-110"
            >
              <FaWhatsapp size={27} />
            </a>

            {/* Instagram Icon */}
            <a
              href={`https://www.instagram.com/${instagramUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow us on Instagram"
              className="text-white/70 hover:text-[#E4405F] transition-transform hover:scale-110"
            >
              <FaInstagram size={25} />
            </a>

          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-semibold text-lg mb-4">Quick Links</h3>

          <ul className="space-y-3 text-sm text-white/60">
            <li><a href="/" className="hover:text-primary">Home</a></li>
            <li><a href="/gifts" className="hover:text-primary">Explore Gifts</a></li>
            <li><a href="/account" className="hover:text-primary">My Account</a></li>
          </ul>
        </div>

        {/* Policies */}
        <div>
          <h3 className="font-semibold text-lg mb-4">Policies</h3>

          <ul className="space-y-3 text-sm text-white/60">
            <li>
              <a href="/privacy-policy" className="hover:text-primary">
                Privacy Policy
              </a>
            </li>
            <li>
              <a href="/terms-and-conditions" className="hover:text-primary">
                Terms & Conditions
              </a>
            </li>
            <li>
              <a href="/refund-policy" className="hover:text-primary">
                Refund & Cancellation Policy
              </a>
            </li>
          </ul>
        </div>

      </div>

      {/* Copyright */}
      <div className="border-t border-white/20 mt-10 pt-6 flex flex-col md:flex-row justify-between gap-3 text-xs text-white/50">
        <p>
          © {new Date().getFullYear()} MadeWithLove. All rights reserved.
        </p>

        <p>Made with ❤️ for your special moments.</p>
      </div>

    </footer>
  );
}

export default Footer;
