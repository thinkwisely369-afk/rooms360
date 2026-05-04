import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Building2, CheckCircle2, Copy, Image as ImageIcon, FileText, Upload, X, Loader2, Star, ShieldCheck, ClipboardCheck, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useHotelRegistrations } from "@/hooks/useHotelRegistrations";
import { properties, type HotelRegistration } from "@/lib/data";
import { processImage } from "@/lib/imageProcessor";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SRI_LANKA_LOCATIONS } from "@/lib/locationData";
import Meta from "@/components/Meta";

const ASSESSMENT_ITEMS = [
  { id: "washrooms", label: "Washrooms" },
  { id: "water", label: "Water" },
  { id: "bed", label: "Bed" },
  { id: "roomCondition", label: "Room Condition" },
  { id: "ac", label: "AC", hasNA: true },
  { id: "lights", label: "Lights/Bulbs" },
  { id: "cleaning", label: "Cleaning" },
  { id: "smell", label: "Smell" },
];

const Register = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const seedIds = useMemo(() => properties.map((p) => p.registrationId), []);
  const { registrations, register } = useHotelRegistrations(seedIds);

  const [isProcessing, setIsProcessing] = useState(false);
  const [districtSearch, setDistrictSearch] = useState("");
  const [form, setForm] = useState({
    agentCode: "",
    hotelName: "",
    ownerName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    district: "",
    acRooms: 0,
    nonAcRooms: 0,
    rooms: 0,
    description: "",
    privacyBadges: [] as string[],
    mainImage: null as Blob | null,
    otherImages: [] as Blob[],
    govDoc: null as File | null,
    assessment: {} as Record<string, string>,
    impression: "",
  });
  const [previews, setPreviews] = useState({
    main: "",
    others: [] as string[],
    docName: "",
  });
  const [lastCreated, setLastCreated] = useState<HotelRegistration | null>(null);
  
  // Agent Verification State
  const [isVerifying, setIsVerifying] = useState(false);
  const [isAgentVerified, setIsAgentVerified] = useState(false);
  const [agentName, setAgentName] = useState("");
  const [agentError, setAgentError] = useState("");

  const verifyAgent = async () => {
    if (!form.agentCode) return;
    setIsVerifying(true);
    setAgentError("");
    setAgentName("");
    setIsAgentVerified(false);
    
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
      const response = await fetch(`${apiUrl}/verify-agent/${form.agentCode}`);
      const data = await response.json();
      
      if (response.ok && data.agent_name) {
        setAgentName(data.agent_name);
        setIsAgentVerified(true);
        toast({ title: "Agent Verified", description: `Verified: ${data.agent_name}` });
      } else {
        setAgentError("Cannot find an agent");
      }
    } catch (err) {
      setAgentError("Cannot find an agent");
    } finally {
      setIsVerifying(false);
    }
  };

  const isSubmitDisabled = isProcessing || !isAgentVerified;

  const districts = Object.keys(SRI_LANKA_LOCATIONS).sort();
  const filteredDistricts = districts.filter(d => d.toLowerCase().includes(districtSearch.toLowerCase()));
  const availableCities = form.district ? SRI_LANKA_LOCATIONS[form.district].sort() : [];

  const handleDistrictChange = (val: string) => {
    setForm({ ...form, district: val, city: "" });
  };

  const handleMainImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const processed = await processImage(file, 400, 300, "image/webp", 0.72);
      setForm({ ...form, mainImage: processed });
      setPreviews({ ...previews, main: URL.createObjectURL(processed) });
      toast({ title: "Image processed", description: `Main image compressed to ${(processed.size / 1024).toFixed(0)} KB` });
    } catch (err) {
      toast({ title: "Error", description: "Failed to process image", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOtherImagesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    if (form.otherImages.length + files.length > 3) {
      toast({ title: "Limit reached", description: "You can only upload up to 3 secondary images.", variant: "destructive" });
      return;
    }

    setIsProcessing(true);
    try {
      const processedBlobs = await Promise.all(
        files.map((file) => processImage(file, 800, 600, "image/webp", 0.72))
      );
      const newBlobs = [...form.otherImages, ...processedBlobs];
      const newPreviews = [...previews.others, ...processedBlobs.map(b => URL.createObjectURL(b))];
      
      setForm({ ...form, otherImages: newBlobs });
      setPreviews({ ...previews, others: newPreviews });
      const totalKB = processedBlobs.reduce((sum, b) => sum + b.size / 1024, 0);
      toast({ title: "Images processed", description: `${files.length} images compressed to ${totalKB.toFixed(0)} KB total` });
    } catch (err) {
      toast({ title: "Error", description: "Failed to process images", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGovDocChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith("image/")) {
      setIsProcessing(true);
      try {
        const processed = await processImage(file, 1200, 900, "image/webp", 0.7);
        const webpFile = new File([processed], "gov-doc.webp", { type: "image/webp" });
        setForm({ ...form, govDoc: webpFile });
        setPreviews({ ...previews, docName: `gov-doc.webp (${(processed.size / 1024).toFixed(0)} KB)` });
        toast({ title: "Document compressed", description: "Gov doc resized to 1200x900 WebP" });
      } catch {
        setForm({ ...form, govDoc: file });
        setPreviews({ ...previews, docName: file.name });
      } finally {
        setIsProcessing(false);
      }
    } else {
      setForm({ ...form, govDoc: file });
      setPreviews({ ...previews, docName: file.name });
    }
  };

  const removeOtherImage = (index: number) => {
    const newBlobs = [...form.otherImages];
    const newPreviews = [...previews.others];
    URL.revokeObjectURL(newPreviews[index]);
    newBlobs.splice(index, 1);
    newPreviews.splice(index, 1);
    setForm({ ...form, otherImages: newBlobs });
    setPreviews({ ...previews, others: newPreviews });
  };

  const calculateQualityScore = () => {
    // Assessment items: Poor=1, Good=3, Excellent=5
    // Final impression: Good=3, Mint=4, Best=5
    const pointsMap: Record<string, number> = {
      Poor: 1,
      Good: 3,
      Excellent: 5,
      Mint: 4,
      Best: 5,
      "N/A": 0,
    };

    let totalPoints = 0;
    let questionsCount = 0;

    ASSESSMENT_ITEMS.forEach((item) => {
      const rating = form.assessment[item.id];
      if (rating && rating !== "N/A") {
        totalPoints += pointsMap[rating] || 0;
        questionsCount++;
      }
    });

    if (form.impression) {
      totalPoints += pointsMap[form.impression] || (form.impression === "Good" ? 3 : 0);
      questionsCount++;
    }

    if (questionsCount === 0) return 0;
    return Number((totalPoints / questionsCount).toFixed(1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.district || !form.city) {
      toast({ title: "Location Missing", description: "Please select both District and City.", variant: "destructive" });
      return;
    }

    if (!form.agentCode) {
      toast({ title: "Validation Error", description: "B360 Agent Code is mandatory.", variant: "destructive" });
      return;
    }

    if (!isAgentVerified) {
      toast({ title: "Validation Error", description: "Please verify your agent code before submitting.", variant: "destructive" });
      return;
    }

    if (!form.mainImage) {
      toast({ title: "Missing Media", description: "Please upload a main hotel image.", variant: "destructive" });
      return;
    }
    if (form.otherImages.length < 3) {
      toast({ title: "Missing Media", description: "Please upload exactly 3 secondary images.", variant: "destructive" });
      return;
    }
    if (!form.govDoc) {
      toast({ title: "Missing Document", description: "Please upload your Government Registration Certificate.", variant: "destructive" });
      return;
    }

    const qualityRating = calculateQualityScore();
    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.append("agentCode", form.agentCode);
      formData.append("hotelName", form.hotelName);
      formData.append("ownerName", form.ownerName);
      formData.append("email", form.email);
      formData.append("phone", form.phone);
      formData.append("address", form.address);
      formData.append("city", form.city);
      formData.append("district", form.district);
      formData.append("acRooms", form.acRooms.toString());
      formData.append("nonAcRooms", form.nonAcRooms.toString());
      formData.append("description", form.description);
      formData.append("quality_rating", qualityRating.toString());
      form.privacyBadges.forEach((badge, i) => {
        formData.append(`privacyBadges[${i}]`, badge);
      });
      
      if (form.mainImage) {
        formData.append("mainImage", form.mainImage, "main.webp");
      }
      
      form.otherImages.forEach((blob, i) => {
        formData.append(`otherImages[${i}]`, blob, `other-${i}.webp`);
      });

      if (form.govDoc) {
        formData.append("govDoc", form.govDoc);
      }

      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
      const response = await fetch(`${apiUrl}/properties/register`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Registration failed");
        } else if (response.status === 413) {
          throw new Error("Files are too large. Please reduce image sizes and try again.");
        } else {
          throw new Error(`Server error (${response.status}). Please try again.`);
        }
      }

      const result = await response.json();

      setLastCreated({
        registrationId: result.registrationId,
        hotelName: form.hotelName,
        ownerName: form.ownerName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
        acRooms: form.acRooms,
        nonAcRooms: form.nonAcRooms,
        rooms: form.rooms,
        createdAt: new Date().toISOString(),
      });

      toast({
        title: "Hotel registered",
        description: `Unique ID: ${result.registrationId} | Account details sent to ${form.email}`,
      });

      // Clear form
      setForm({
        agentCode: "",
        hotelName: "",
        ownerName: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        district: "",
        acRooms: 0,
        nonAcRooms: 0,
        rooms: 0,
        description: "",
        privacyBadges: [],
        mainImage: null,
        otherImages: [],
        govDoc: null,
        assessment: {},
        impression: "",
      });
      // Redirect to success page
      setTimeout(() => {
        navigate(`/registration-success?id=${result.registrationId}&name=${encodeURIComponent(form.hotelName)}`);
      }, 1500);

    } catch (err: any) {
      toast({
        title: "Registration Failed",
        description: err.message,
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const copyId = (id: string) => {
    navigator.clipboard.writeText(id);
    toast({ title: "Copied", description: `${id} copied to clipboard` });
  };

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <Meta 
        title="Register Your Hotel" 
        description="Become a Rooms360 partner. Register your hotel to reach more guests looking for premium, private short-stays in Sri Lanka." 
        url="https://rooms360.lk/register"
      />
      <div className="px-4 pt-6 md:pt-10 max-w-5xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-foreground flex items-center gap-2">
            <Building2 className="text-primary" /> Register Your Hotel
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Get a unique 5-character ID (3 letters + 2 numbers) so guests can find you instantly.
          </p>
        </motion.div>

        {lastCreated && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-2xl p-5 border border-primary/30 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-primary shrink-0" />
              <div>
                <p className="text-sm text-muted-foreground">Your hotel ID</p>
                <p className="font-display font-bold text-2xl text-foreground tracking-wider">
                  {lastCreated.registrationId}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => copyId(lastCreated.registrationId)}>
              <Copy size={14} /> Copy
            </Button>
          </motion.div>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="agentCode">B360 Agent Code *</Label>
            <div className="flex gap-2 max-w-sm">
              <Input
                id="agentCode"
                placeholder="e.g. AGT001"
                value={form.agentCode}
                onChange={(e) => {
                  setForm({ ...form, agentCode: e.target.value.toUpperCase() });
                  setIsAgentVerified(false);
                  setAgentName("");
                  setAgentError("");
                }}
                className={`uppercase ${isAgentVerified ? "border-emerald-500 bg-emerald-50/30" : ""}`}
              />
              <Button 
                type="button" 
                onClick={verifyAgent} 
                disabled={isVerifying || !form.agentCode}
                className="shrink-0"
              >
                {isVerifying ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify Agent"}
              </Button>
            </div>
            
            {agentName && (
              <p className="text-sm font-medium text-emerald-600 flex items-center gap-1">
                <CheckCircle2 size={14} /> Verified: {agentName}
              </p>
            )}
            
            {agentError && (
              <p className="text-sm font-medium text-destructive flex items-center gap-1">
                <X size={14} /> {agentError}
              </p>
            )}
          </div>
        </div>

        {/* Registration form */}
        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-5 space-y-8">
          <section className="space-y-4">
            <h2 className="font-display font-semibold text-lg text-foreground flex items-center gap-2">
              <Building2 className="text-primary h-5 w-5" /> Hotel Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="hotelName">Hotel name *</Label>
                <Input
                  id="hotelName"
                  required
                  value={form.hotelName}
                  onChange={(e) => setForm({ ...form, hotelName: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ownerName">Owner name *</Label>
                <Input
                  id="ownerName"
                  required
                  value={form.ownerName}
                  onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              
              <div className="space-y-1.5">
                <Label htmlFor="district">District *</Label>
                <Select onValueChange={handleDistrictChange} value={form.district}>
                  <SelectTrigger id="district">
                    <SelectValue placeholder="Select District" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    <div className="px-2 py-2 border-b">
                      <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search District..."
                          className="pl-8 h-9"
                          value={districtSearch}
                          onChange={(e) => setDistrictSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    {filteredDistricts.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="city">City *</Label>
                <Select
                  disabled={!form.district}
                  onValueChange={(val) => setForm({ ...form, city: val })}
                  value={form.city}
                >
                  <SelectTrigger id="city">
                    <SelectValue placeholder={form.district ? "Select City" : "Choose District First"} />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {availableCities.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="acRooms">AC Rooms *</Label>
                <Input
                  id="acRooms"
                  type="number"
                  min={0}
                  required
                  value={form.acRooms}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setForm({ ...form, acRooms: val, rooms: val + form.nonAcRooms });
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nonAcRooms">Non-AC Rooms *</Label>
                <Input
                  id="nonAcRooms"
                  type="number"
                  min={0}
                  required
                  value={form.nonAcRooms}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setForm({ ...form, nonAcRooms: val, rooms: val + form.acRooms });
                  }}
                />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-primary font-bold">Total Rooms: {form.rooms}</Label>
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label>Privacy & Facility Badges</Label>
                <div className="flex flex-wrap gap-2">
                  {["Discreet Entry", "No ID Storage", "Private Parking", "Self Check-in"].map((badge) => {
                    const active = form.privacyBadges.includes(badge);
                    return (
                      <button
                        key={badge}
                        type="button"
                        onClick={() => setForm({
                          ...form,
                          privacyBadges: active
                            ? form.privacyBadges.filter((b) => b !== badge)
                            : [...form.privacyBadges, badge],
                        })}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                          active
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-transparent text-muted-foreground border-border hover:border-emerald-500 hover:text-emerald-600"
                        }`}
                      >
                        {active ? "✓ " : ""}{badge}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-muted-foreground">Select all that apply — shown on the property card</p>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-display font-semibold text-lg text-foreground flex items-center gap-2">
              <ImageIcon className="text-primary h-5 w-5" /> Hotel Media
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label>Main Hotel Image * (400x300)</Label>
                <div className="relative group aspect-[4/3] rounded-xl overflow-hidden bg-muted border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors">
                  {previews.main ? (
                    <>
                      <img src={previews.main} className="w-full h-full object-cover" alt="Main" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Button type="button" variant="secondary" size="sm" onClick={() => document.getElementById("main-upload")?.click()}>
                          Replace
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center p-4" onClick={() => document.getElementById("main-upload")?.click()}>
                      <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                      <p className="mt-2 text-xs text-muted-foreground">Click to upload main image</p>
                    </div>
                  )}
                  {isProcessing && (
                    <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  )}
                  <input
                    id="main-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleMainImageChange}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label>Secondary Images * (Exactly 3, 800x600)</Label>
                <div className="grid grid-cols-3 gap-2">
                  {previews.others.map((url, i) => (
                    <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                      <img src={url} className="w-full h-full object-cover" alt={`Sec ${i}`} />
                      <button
                        type="button"
                        onClick={() => removeOtherImage(i)}
                        className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded-full hover:bg-black"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                  {previews.others.length < 3 && (
                    <div
                      onClick={() => document.getElementById("others-upload")?.click()}
                      className="aspect-square rounded-lg border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-primary/50"
                    >
                      <Upload className="h-5 w-5 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <input
                  id="others-upload"
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={handleOtherImagesChange}
                />
                <p className="text-[10px] text-muted-foreground italic">
                  Remaining: {3 - previews.others.length} slots
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-display font-semibold text-lg text-foreground flex items-center gap-2">
              <ClipboardCheck className="text-primary h-5 w-5" /> Agent Quality Assessment
            </h2>
            <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10 space-y-6">
              <div className="flex items-center gap-2 text-primary font-medium text-sm mb-4">
                <ShieldCheck size={16} /> <span>Staff-Only Assessment Area</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {ASSESSMENT_ITEMS.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-4">
                    <Label htmlFor={item.id} className="text-sm">{item.label}</Label>
                    <Select
                      onValueChange={(val) => setForm({ ...form, assessment: { ...form.assessment, [item.id]: val } })}
                      value={form.assessment[item.id] || ""}
                    >
                      <SelectTrigger className="w-[120px] h-8 text-xs">
                        <SelectValue placeholder="Rating" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Poor">Poor</SelectItem>
                        <SelectItem value="Good">Good</SelectItem>
                        <SelectItem value="Excellent">Excellent</SelectItem>
                        {item.hasNA && <SelectItem value="N/A">N/A</SelectItem>}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-primary/10">
                <Label className="block mb-3 text-sm font-semibold">Final Impression *</Label>
                <RadioGroup 
                  onValueChange={(val) => setForm({ ...form, impression: val })}
                  className="flex gap-4"
                >
                  {["Good", "Mint", "Best"].map((opt) => (
                    <div key={opt} className="flex items-center space-x-2">
                      <RadioGroupItem value={opt} id={`imp-${opt}`} />
                      <Label htmlFor={`imp-${opt}`} className="cursor-pointer">{opt}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              {(() => {
                const liveScore = calculateQualityScore();
                const filled = Math.round(liveScore);
                const hasScore = liveScore > 0;
                return (
                  <div className="bg-background/50 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Quality Rank</p>
                      {hasScore ? (
                        <p className="text-2xl font-display font-bold text-emerald-600">
                          {liveScore.toFixed(1)} <span className="text-sm font-normal text-muted-foreground">/ 5</span>
                        </p>
                      ) : (
                        <p className="text-sm text-muted-foreground">Rate items above to see score</p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={20}
                          className={s <= filled && hasScore
                            ? "text-emerald-500 fill-emerald-500"
                            : "text-muted fill-muted"}
                        />
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-display font-semibold text-lg text-foreground flex items-center gap-2">
              <FileText className="text-primary h-5 w-5" /> Admin Document
            </h2>
            <div className="space-y-3">
              <Label htmlFor="govDoc">Government Registration Certificate *</Label>
              <div className="flex items-center gap-4">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full md:w-auto border-dashed hover:border-primary"
                  onClick={() => document.getElementById("doc-upload")?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" /> 
                  {previews.docName || "Upload Certificate (PDF, JPG, PNG)"}
                </Button>
                {previews.docName && (
                  <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                    <CheckCircle2 size={12} /> Ready for Admin Review
                  </span>
                )}
              </div>
              <input
                id="doc-upload"
                type="file"
                accept=".pdf,image/jpeg,image/png"
                className="hidden"
                onChange={handleGovDocChange}
              />
              <p className="text-[10px] text-muted-foreground bg-primary/5 p-2 rounded border border-primary/10">
                🔒 **Security Notice**: This document is strictly for verification purposes only. It will be flagged for **Admin-Only** access and will never be shared publicly or listed on the frontend.
              </p>
            </div>
          </section>

          <Button type="submit" className="w-full md:w-auto" disabled={isSubmitDisabled}>
            {isProcessing ? "Processing Images..." : (isAgentVerified ? "Register Hotel" : "Verify Agent to Register")}
          </Button>
        </form>

        {registrations.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display font-semibold text-lg text-foreground">Your Registrations</h2>
            <div className="space-y-2">
              {registrations.map((r) => (
                <div
                  key={r.registrationId}
                  className="glass-card rounded-xl p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">{r.hotelName}</p>
                    <p className="text-xs text-muted-foreground">
                      {r.city} · {r.acRooms} AC / {r.nonAcRooms} Non-AC
                    </p>
                  </div>
                  <button
                    onClick={() => copyId(r.registrationId)}
                    className="font-mono font-bold text-primary tracking-wider text-sm bg-primary/10 px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-colors"
                  >
                    {r.registrationId}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Register;
