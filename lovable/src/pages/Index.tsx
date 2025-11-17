import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Briefcase } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Sistema ATS
          </h1>
          <p className="text-xl text-muted-foreground">
            Applicant Tracking System - Gestión Integral de Candidatos
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/candidates')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-6 w-6 text-primary" />
                Gestión de Candidatos
              </CardTitle>
              <CardDescription>
                Administra el ciclo de vida completo de los candidatos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Alta, modificación y eliminación de candidatos</li>
                <li>• Experiencia laboral y formación académica</li>
                <li>• Habilidades y logros profesionales</li>
                <li>• Carga de currículum vitae</li>
              </ul>
              <Button className="mt-4 w-full">
                Acceder
              </Button>
            </CardContent>
          </Card>

          <Card className="opacity-60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-6 w-6 text-muted-foreground" />
                Próximamente
              </CardTitle>
              <CardDescription>
                Más funcionalidades en desarrollo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Gestión de ofertas de empleo</li>
                <li>• Proceso de selección</li>
                <li>• Entrevistas y evaluaciones</li>
                <li>• Reportes y analíticas</li>
              </ul>
              <Button className="mt-4 w-full" disabled>
                Próximamente
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg">Instrucciones de Configuración</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <strong>URL del Backend:</strong> Configure la variable de entorno <code className="bg-muted px-2 py-1 rounded">VITE_API_BASE_URL</code> en su archivo <code className="bg-muted px-2 py-1 rounded">.env</code>
            </p>
            <p className="text-muted-foreground">
              Ejemplo: <code className="bg-muted px-2 py-1 rounded">VITE_API_BASE_URL=http://localhost:3000/api</code>
            </p>
            <p className="text-muted-foreground mt-4">
              Esta interfaz se conectará a su backend Express/Prisma/PostgreSQL para todas las operaciones de datos.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Index;
