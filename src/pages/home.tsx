import { RootLayout } from "@/components/layout/root-layout";
import { Link } from "wouter";
import { useListServices, useListCategories, useListBanners } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Search, Zap, Shield, Clock, ImageIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: servicesData, isLoading: loadingServices } = useListServices({ limit: 8, featured: true });
  const { data: categories, isLoading: loadingCategories } = useListCategories();
  const { data: banners, isLoading: loadingBanners } = useListBanners();

  return (
    <RootLayout>
      {/* Hero / Banner Section */}
      <section className="relative pt-12 pb-24 overflow-hidden">
        {/* Abstract Background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-[128px]" />
        </div>

        <div className="container relative z-10 mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-6xl font-bold mb-6 tracking-tight text-white"
            >
              الخدمات الرقمية، <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">بمستوى جديد</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-muted-foreground mb-8"
            >
              أسرع وأضمن منصة لشحن الألعاب والخدمات الرقمية. أسعار منافسة، تنفيذ فوري، ودعم فني على مدار الساعة.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex justify-center"
            >
              <div className="relative w-full max-w-xl flex items-center">
                <Search className="absolute right-4 w-5 h-5 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder="ابحث عن خدمة، لعبة، أو بطاقة..." 
                  className="w-full h-14 pl-4 pr-12 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all backdrop-blur-sm"
                />
                <button className="absolute left-2 h-10 px-6 rounded-xl bg-primary text-white font-medium hover:bg-primary/90 transition-colors">
                  بحث
                </button>
              </div>
            </motion.div>
          </div>

          {/* Quick Categories */}
          <div className="flex flex-wrap justify-center gap-3 mb-16">
            {loadingCategories ? (
              Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-32 rounded-xl" />
              ))
            ) : (
              categories?.map(category => (
                <Link 
                  key={category.id} 
                  href={`/services?categoryId=${category.id}`}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl bg-card border border-white/5 hover:border-primary/50 hover:bg-primary/5 transition-all text-sm font-medium"
                >
                  {category.imageUrl && (
                    <img src={category.imageUrl} alt={category.name} className="w-5 h-5 object-cover rounded" />
                  )}
                  {category.name}
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Featured Services */}
      <section className="py-24 bg-card/30 border-y border-white/5 relative">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-bold text-white">الخدمات المميزة</h2>
            <Link href="/services" className="text-primary hover:text-primary/80 font-medium flex items-center gap-1">
              عرض الكل &larr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loadingServices ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-2xl" />
              ))
            ) : (
              servicesData?.services.map(service => (
                <Link 
                  key={service.id} 
                  href={`/services/${service.id}`}
                  className="group flex flex-col bg-card border border-white/5 hover:border-primary/30 rounded-2xl overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10"
                >
                  <div className="aspect-[4/3] bg-white/5 relative overflow-hidden">
                    {service.imageUrl ? (
                      <img src={service.imageUrl} alt={service.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <ImageIcon className="w-12 h-12 opacity-20" />
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-semibold text-lg text-white mb-2 line-clamp-1">{service.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">{service.description}</p>
                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                      <span className="text-xl font-bold text-primary">{service.price} ر.س</span>
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                        &larr;
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-card border border-white/5 text-center">
              <div className="w-16 h-16 mx-auto bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6">
                <Zap className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">تنفيذ فوري</h3>
              <p className="text-muted-foreground">معظم خدماتنا تتم معالجتها وتسليمها بشكل آلي وفوري بمجرد إتمام الطلب.</p>
            </div>
            <div className="p-8 rounded-2xl bg-card border border-white/5 text-center">
              <div className="w-16 h-16 mx-auto bg-accent/10 text-accent rounded-2xl flex items-center justify-center mb-6">
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">دفع آمن</h3>
              <p className="text-muted-foreground">نوفر طرق دفع متعددة ومشفرة بالكامل لضمان أمان معلوماتك المالية.</p>
            </div>
            <div className="p-8 rounded-2xl bg-card border border-white/5 text-center">
              <div className="w-16 h-16 mx-auto bg-green-500/10 text-green-500 rounded-2xl flex items-center justify-center mb-6">
                <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">دعم 24/7</h3>
              <p className="text-muted-foreground">فريق دعم فني متواجد على مدار الساعة للرد على استفساراتكم ومساعدتكم.</p>
            </div>
          </div>
        </div>
      </section>
    </RootLayout>
  );
}
