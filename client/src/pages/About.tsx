import { Layout } from "@/components/Layout";
import { GraduationCap, Users, Globe2, BookOpen } from "lucide-react";

export default function About() {
  return (
    <Layout>
      <div className="bg-primary/20 py-24">
        <div className="container-custom text-center">
          <h1 className="text-6xl md:text-8xl font-display font-black mb-8 leading-tight tracking-tight">About <br /> Hu-Jambo</h1>
          <p className="text-foreground text-xl md:text-2xl max-w-2xl mx-auto font-bold leading-relaxed opacity-80">
            Empowering the world to speak Kiswahili and connect with the rich culture of East Africa.
          </p>
        </div>
      </div>

      <div className="bg-background py-24">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 gap-16 items-center mb-24">
            <div>
              <h2 className="text-4xl font-bold font-display mb-6">Our Mission</h2>
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                Hu-Jambo was founded with a single goal: to make Kiswahili accessible to everyone, everywhere. We believe that language is the most powerful tool for connection, and by teaching the language of East Africa, we're building bridges across cultures.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Our platform combines modern learning techniques with authentic cultural context, ensuring that you don't just learn words, but you understand the soul of the language.
              </p>
            </div>
            <div className="relative">
              <div className="aspect-square bg-primary/10 rounded-[3rem] flex items-center justify-center">
                <GraduationCap className="w-32 h-32 text-primary opacity-20" />
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                title: "Expert Instructors",
                desc: "Learn from native speakers and expert educators with years of experience."
              },
              {
                icon: Globe2,
                title: "Global Community",
                desc: "Join thousands of learners from all over the world mastering Kiswahili."
              },
              {
                icon: BookOpen,
                title: "Structured Curriculum",
                desc: "From absolute beginner to advanced fluency, our courses follow a logical path."
              }
            ].map((item, i) => (
              <div key={i} className="bg-card p-10 rounded-[2rem] border-2 border-border/50">
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6">
                  <item.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold font-display mb-4">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
