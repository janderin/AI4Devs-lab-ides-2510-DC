import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { HelpCircle, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Autocomplete } from '@/components/ui/autocomplete';
import { Candidate, CandidateFormData, WorkExperience, Knowledge, CandidateSkill, Achievement } from '@/types/candidate';
import { candidateService } from '@/services/candidateService';
import { useAutocomplete } from '@/hooks/useAutocomplete';
import { es } from '@/i18n/es';
import { toast } from '@/hooks/use-toast';
import { WorkExperienceSection } from './WorkExperienceSection';
import { KnowledgeSection } from './KnowledgeSection';
import { SkillsSection } from './SkillsSection';
import { AchievementsSection } from './AchievementsSection';

const candidateSchema = z.object({
  name: z.string().min(1, es.validation.required).max(100),
  surname: z.string().min(1, es.validation.required).max(100),
  email: z.string().email(es.validation.email).max(255),
  phone: z.string().max(20).optional(),
  status_id: z.string().min(1, es.validation.required),
  state_id: z.string().optional(),
  source_id: z.string().optional(),
});

interface CandidateFormProps {
  candidate?: Candidate;
  onSuccess: () => void;
  onCancel: () => void;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_FILE_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

export function CandidateForm({ candidate, onSuccess, onCancel }: CandidateFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [workExperiences, setWorkExperiences] = useState<WorkExperience[]>([]);
  const [knowledge, setKnowledge] = useState<Knowledge[]>([]);
  const [skills, setSkills] = useState<CandidateSkill[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  const statuses = useAutocomplete({
    fetchFn: candidateService.getStatuses.bind(candidateService),
  });

  const states = useAutocomplete({
    fetchFn: candidateService.getStates.bind(candidateService),
  });

  const sources = useAutocomplete({
    fetchFn: candidateService.getSources.bind(candidateService),
  });

  const form = useForm<z.infer<typeof candidateSchema>>({
    resolver: zodResolver(candidateSchema),
    defaultValues: {
      name: candidate?.name || '',
      surname: candidate?.surname || '',
      email: candidate?.email || '',
      phone: candidate?.phone || '',
      status_id: candidate?.status_id || '',
      state_id: candidate?.state_id || '',
      source_id: candidate?.source_id || '',
    },
  });

  useEffect(() => {
    statuses.search('');
  }, []);

  useEffect(() => {
    if (candidate) {
      setWorkExperiences(candidate.work_experience || []);
      setKnowledge(candidate.knowledge || []);
      setSkills(candidate.skills || []);
      setAchievements(candidate.achievements || []);
    }
  }, [candidate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
      toast({
        title: "Error",
        description: es.candidates.invalidCV,
        variant: "destructive",
      });
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast({
        title: "Error",
        description: es.candidates.invalidCV,
        variant: "destructive",
      });
      return;
    }

    setCvFile(file);
  };

  const onSubmit = async (data: z.infer<typeof candidateSchema>) => {
    if (!candidate && !cvFile) {
      toast({
        title: "Error",
        description: "Debe cargar un CV",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const formData: CandidateFormData = {
        ...data,
        cv_file: cvFile || undefined,
        work_experience: workExperiences,
        knowledge,
        skills,
        achievements,
      };

      if (candidate) {
        await candidateService.updateCandidate(candidate.id, formData);
        toast({
          title: es.candidates.candidateUpdated,
        });
      } else {
        await candidateService.createCandidate(formData);
        toast({
          title: es.candidates.candidateAdded,
        });
      }
      
      onSuccess();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Error al guardar candidato",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>
              {candidate ? es.candidates.editCandidate : es.candidates.addCandidate}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      {es.candidates.name}
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{es.candidates.nameTooltip}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="surname"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      {es.candidates.surname}
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{es.candidates.surnameTooltip}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      {es.candidates.email}
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{es.candidates.emailTooltip}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </FormLabel>
                    <FormControl>
                      <Input {...field} type="email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      {es.candidates.phone}
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{es.candidates.phoneTooltip}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </FormLabel>
                    <FormControl>
                      <Input {...field} type="tel" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      {es.candidates.status}
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{es.candidates.statusTooltip}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </FormLabel>
                    <FormControl>
                      <Autocomplete
                        value={field.value}
                        onValueChange={field.onChange}
                        options={statuses.options}
                        onSearch={statuses.search}
                        allowCreate={false}
                        placeholder="Seleccionar estado..."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="state_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      {es.candidates.state}
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{es.candidates.stateTooltip}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </FormLabel>
                    <FormControl>
                      <Autocomplete
                        value={field.value}
                        onValueChange={field.onChange}
                        options={states.options}
                        onSearch={states.search}
                        allowCreate={false}
                        placeholder="Seleccionar ciudad..."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="source_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      {es.candidates.source}
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{es.candidates.sourceTooltip}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </FormLabel>
                    <FormControl>
                      <Autocomplete
                        value={field.value}
                        onValueChange={field.onChange}
                        options={sources.options}
                        onSearch={sources.search}
                        onCreate={sources.create}
                        placeholder="Seleccionar fuente..."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  {es.candidates.cv}
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-4 w-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{es.candidates.cvTooltip}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="file"
                    accept=".pdf,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                    id="cv-upload"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('cv-upload')?.click()}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {cvFile ? cvFile.name : candidate ? 'Cambiar CV' : 'Subir CV'}
                  </Button>
                  {cvFile && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setCvFile(null)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <WorkExperienceSection
          experiences={workExperiences}
          onChange={setWorkExperiences}
        />

        <KnowledgeSection
          knowledge={knowledge}
          onChange={setKnowledge}
        />

        <SkillsSection
          skills={skills}
          onChange={setSkills}
        />

        <AchievementsSection
          achievements={achievements}
          onChange={setAchievements}
        />

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={onCancel}>
            {es.common.cancel}
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? es.common.loading : es.common.save}
          </Button>
        </div>
      </form>
    </Form>
  );
}
