import { Link } from "react-router-dom";
import Logo from "@/components/organisms/logo";

export default function ResultScreen({ variant = "success", titleTop, titleBottom }) {
  const isSuccess = variant === "success";

  return (
    <div className="min-h-[100svh] bg-white">
      
      <div className="px-4 sm:px-6 lg:pl-[200px] pt-8">
        <Logo
          href="/"
          imgSrc="/logo.png"
          size="xl"                       
          alt="EPIC"
          className="h-6 sm:h-8 w-auto"  
        />
      </div>


      <main className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="flex items-center justify-center text-center py-20 sm:py-28">
          <div>
            
            <div className="mx-auto mb-6 sm:mb-8 h-12 w-12 sm:h-14 sm:w-14 grid place-items-center">
              {isSuccess ? (
                <svg viewBox="0 0 24 24" className="h-full w-full">
                  <path
                    d="m12 3.75 2.351 4.763 5.259.764-3.805 3.708.898 5.235L12 16.9l-4.703 2.52.898-5.235L4.39 9.277l5.259-.764L12 3.75Z"
                    fill="none"
                    stroke="#16A34A"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-full w-full">
                  <path
                    d="M12 3 1.8 20.25h20.4L12 3Z"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="1.8"
                  />
                  <path d="M12 8v6" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="12" cy="16.5" r="1" fill="#F59E0B" />
                </svg>
              )}
            </div>

            
            <h1 className="font-extrabold tracking-tight text-neutral-900 text-2xl sm:text-3xl md:text-4xl leading-tight">
              {titleTop}
              <br />
              {titleBottom}
            </h1>

            
            <div className="mt-6 sm:mt-8 flex items-center justify-center gap-3">
              <Link
                to="/products"
                className="rounded-full bg-purple-900 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow hover:bg-purple-800"
              >
                ORDER MORE
              </Link>
              <Link
                to="/"
                className="rounded-full border border-purple-900 px-5 py-2.5 text-xs sm:text-sm font-semibold text-purple-900 hover:bg-purple-50"
              >
                GOTO HOMEPAGE
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
