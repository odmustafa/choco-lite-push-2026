'use client';

import { useQuery, useMutation, useAction } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useState } from 'react';
import { Id } from '@/convex/_generated/dataModel';
import { useRoleAccess } from '@/hooks/useRoleAccess';
import { BadgeStats, BadgeLeaderboard } from '@/components/badges/BadgeDisplay';
import DataManagerCitiesForm from '@/components/admin/DataManagerCitiesForm';
import DataManagerVenues from '@/components/admin/DataManagerVenues';
import DataManagerShows from '@/components/admin/DataManagerShows';
import BadgesManagerPanel from '@/components/admin/BadgesManagerPanel';
import WindowModal from "@/components/ui/WindowModal";
import ModalDock from "@/components/ui/ModalDock";



// Minimal type for selected artist application to satisfy linting without over-coupling
interface SelectedArtistApp {
    _id: string | Id<"artistApplications">;
    status: "pending" | "under_review" | "approved" | "rejected" | "waitlisted";
    user?: { fullName?: string; email?: string } | null;
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
    show?: { title?: string } | null;
    showId: string | Id<"shows">;
    submittedAt: number;
    artistAlias?: string | null;
    location?: string | null;
    medium: string;
    experienceLevel: "beginner" | "intermediate" | "advanced" | "professional";
    artistStatement: string;
    specialRequirements?: string | null;
}

interface SelectedVendorApp {
    _id: string | Id<"vendorApplications">;
    status: "pending" | "under_review" | "approved" | "rejected" | "waitlisted";
    user?: { fullName?: string; email?: string } | null;
    businessName?: string | null;
    productDescription?: string | null;
    boothSizeNeeded?: string | null;
    show?: { title?: string } | null;
    showId: string | Id<"shows">;
    submittedAt: number;
}

export default function AdminDashboard() {
    const [selectedTab, setSelectedTab] = useState<'overview' | 'artists' | 'vendors' | 'contacts' | 'users' | 'badges' | 'cities' | 'venues' | 'shows' | 'notifications' | 'sync' | 'maintenance' | 'settings'>('overview');
    const [selectedArtistApp, setSelectedArtistApp] = useState<SelectedArtistApp | null>(null);

    const [selectedVendorApp, setSelectedVendorApp] = useState<SelectedVendorApp | null>(null);
    const [dockItems, setDockItems] = useState<{ id: string; label: string; onRestore: () => void }[]>([]);


    // Role-based access control
    const { isLoaded, canViewAdminDashboard, userRole, convexUser } = useRoleAccess();

    // Get all data for admin dashboard
    const artistApplications = useQuery(api.artistApplications.getAllArtistApplications, {});
    const vendorApplications = useQuery(api.vendorApplications.getAllVendorApplications, {});
    const contactSubmissions = useQuery(api.contactForms.getAllContactSubmissions, {});
    const allUsers = useQuery(api.users.getAllUsers, {});
    const userStats = useQuery(api.users.getUserStats);
    const allCities = useQuery(api.cities.getAll);
    const notificationSignups = useQuery(api.applicationNotifications.getAll);
    const notificationStats = useQuery(api.applicationNotifications.getCountByCity);

    // Integrations
    const integrationStatus = useQuery(api.integrations.getEventbriteStatus, {});
    const setEventbriteSettings = useMutation(api.integrations.setEventbriteSettings);
    const [ebToken, setEbToken] = useState('');
    const [ebOrgId, setEbOrgId] = useState('');

    const listOrgEvents = useAction(api.integrations.listEventbriteOrgEvents);
    const syncNewEvents = useAction(api.integrations.syncEventbriteNewEvents);
    const [eventsPreview, setEventsPreview] = useState<{ id: string; name: string | null; venue: { city: string | null } | null }[] | null>(null);
    const [checking, setChecking] = useState(false);
    const [syncing, setSyncing] = useState(false);
    const refreshAvailability = useAction(api.integrations.refreshEventbriteAvailabilityForUpcoming);
    const [syncingAvail, setSyncingAvail] = useState(false);


    // Maintenance mutations
    const normalizeCities = useMutation(api.cities.adminNormalizeAndDeduplicateCities);
    const normalizeVenues = useMutation(api.venues.adminNormalizeAndDeduplicateVenues);
    const [maintainingCities, setMaintainingCities] = useState(false);
    const [maintainingVenues, setMaintainingVenues] = useState(false);

    const updateUserRoleMutation = useMutation(api.users.updateUserRole);

    // Mutations for updating application status
    const updateArtistStatus = useMutation(api.artistApplications.updateApplicationStatus);
    const updateVendorStatus = useMutation(api.vendorApplications.updateVendorApplicationStatus);
    const updateContactStatus = useMutation(api.contactForms.updateContactStatus);
    const toggleCityApplications = useMutation(api.cities.toggleApplications);

    // Loading state
    if (!isLoaded || !artistApplications || !vendorApplications || !contactSubmissions || !userStats || !allCities) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
                    <p className="text-gray-300">Loading admin dashboard...</p>
                </div>
            </div>
        );
    }

    // Access control check
    if (!canViewAdminDashboard()) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-pink-500 mb-4">Access Denied</h1>
                    <p className="text-gray-300 mb-4">
                        You don&apos;t have permission to access the admin dashboard.
                    </p>
                    <p className="text-gray-400 text-sm">
                        Required role: admin | Your role: {userRole}
                    </p>
                </div>
            </div>
        );
    }

    // Calculate stats
    const totalArtistApplications = artistApplications.length;
    const pendingArtistApplications = artistApplications.filter(app => app.status === 'pending').length;
    const approvedArtistApplications = artistApplications.filter(app => app.status === 'approved').length;

    const totalVendorApplications = vendorApplications.length;
    const pendingVendorApplications = vendorApplications.filter(app => app.status === 'pending').length;
    const approvedVendorApplications = vendorApplications.filter(app => app.status === 'approved').length;

    const totalContactSubmissions = contactSubmissions.length;
    const unreadContactSubmissions = contactSubmissions.filter(sub => sub.status === 'new').length;

    const totalUsers = userStats?.totalUsers || 0;
    const adminUsers = userStats?.usersByRole.admin || 0;

    const handleStatusUpdate = async (
        type: 'artist' | 'vendor' | 'contact',
        id: Id<'artistApplications'> | Id<'vendorApplications'> | Id<'contactForms'>,
        newStatus: string
    ) => {
        try {
            if (type === 'artist' && convexUser) {
                await updateArtistStatus({
                    applicationId: id as Id<'artistApplications'>,
                    status: newStatus as 'pending' | 'approved' | 'rejected' | 'under_review',
                    reviewedBy: convexUser._id
                });
            } else if (type === 'vendor' && convexUser) {
                await updateVendorStatus({
                    applicationId: id as Id<'vendorApplications'>,
                    status: newStatus as 'pending' | 'approved' | 'rejected' | 'under_review',
                    reviewedBy: convexUser._id
                });
            } else if (type === 'contact') {
                await updateContactStatus({
                    id: id as Id<'contactForms'>,
                    status: newStatus as 'new' | 'read' | 'responded'
                });
            }
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    return (
        <div className="min-h-screen bg-black text-white">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <section className="hero-section mb-8">
                        <div className="hero-content">
                            <h1 className="hero-title">Admin Dashboard</h1>
                            <p className="hero-subtitle">
                                Manage Chocolate and Art Show events, artists, and submissions
                            </p>
                        </div>
                    </section>

                    {/* Stats Overview */}
                    <section className="cities-grid mb-8">
                        <article className="city-card">
                            <div className="city-card__header">
                                <h2 className="city-card__title">Artist Applications</h2>
                                <span className="city-card__status">{totalArtistApplications}</span>
                            </div>
                            <div className="city-card__details">
                                <div className="city-card__detail">
                                    {pendingArtistApplications} pending • {approvedArtistApplications} approved
                                </div>
                            </div>
                        </article>

                        <article className="city-card">
                            <div className="city-card__header">
                                <h2 className="city-card__title">Vendor Applications</h2>
                                <span className="city-card__status">{totalVendorApplications}</span>
                            </div>
                            <div className="city-card__details">
                                <div className="city-card__detail">
                                    {pendingVendorApplications} pending • {approvedVendorApplications} approved
                                </div>{/*
<Clips>
	<versionInfo name="Resolume Arena" majorVersion="7" minorVersion="15" microVersion="0" revision="23381"/>
	<Clip name="Clip" uniqueId="1758317086317" layerIndex="1" columnIndex="69" persistent="0">
		<Params name="Params">
			<Param name="Name" T="STRING" default="Sine Wave" value="Sine Wave"/>
			<ParamChoice name="ColorId" T="INT32" default="0" value="0" storeChoices="0"/>
			<ParamRange name="LoadProgress" T="DOUBLE" default="0" value="1">
				<PhaseSourceStatic name="PhaseSourceStatic" phase="1"/>
				<BehaviourDouble name="BehaviourDouble"/>
				<ValueRange name="defaultRange" min="0" max="1"/>
				<ValueRange name="minMax" min="0" max="1"/>
				<ValueRange name="startStop" min="0" max="1"/>
			</ParamRange>
			<ParamRange name="AutoPilotLoopCount" altName="Loops" T="DOUBLE" default="1" value="1">
				<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
				<BehaviourDouble name="BehaviourDouble"/>
				<ValueRange name="defaultRange" min="1" max="10000"/>
				<ValueRange name="minMax" min="1" max="10000"/>
				<ValueRange name="startStop" min="1" max="10000"/>
			</ParamRange>
			<ParamChoice name="Ignore Column Trigger" default="0" value="0" storeChoices="0"/>
			<ParamChoice name="TransportType" default="0" value="1" storeChoices="0"/>
			<ParamChoice name="Clip Trigger Style" default="0" value="0" storeChoices="0"/>
			<ParamChoice name="FaderStart" default="0" value="0" storeChoices="0"/>
			<ParamChoice name="Clip Target" default="0" value="0" storeChoices="0"/>
			<ParamChoice name="Beat Snap" default="0" value="0" storeChoices="0"/>
			<Param name="AutoPilot" default="AAAAAAAAAAA=,AAAAAAAAAAA=" value="AAAAAAAAAAA=,AAAAAAAAAAA="/>
		</Params>
		<Params name="Dashboard">
			<ParamRange name="Link 1" T="DOUBLE" default="0" value="0">
				<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
				<BehaviourDouble name="BehaviourDouble"/>
				<ValueRange name="defaultRange" min="0" max="1"/>
				<ValueRange name="minMax" min="0" max="1"/>
				<ValueRange name="startStop" min="0" max="1"/>
			</ParamRange>
			<ParamRange name="Link 2" T="DOUBLE" default="0" value="0">
				<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
				<BehaviourDouble name="BehaviourDouble"/>
				<ValueRange name="defaultRange" min="0" max="1"/>
				<ValueRange name="minMax" min="0" max="1"/>
				<ValueRange name="startStop" min="0" max="1"/>
			</ParamRange>
			<ParamRange name="Link 3" T="DOUBLE" default="0" value="0">
				<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
				<BehaviourDouble name="BehaviourDouble"/>
				<ValueRange name="defaultRange" min="0" max="1"/>
				<ValueRange name="minMax" min="0" max="1"/>
				<ValueRange name="startStop" min="0" max="1"/>
			</ParamRange>
			<ParamRange name="Link 4" T="DOUBLE" default="0" value="0">
				<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
				<BehaviourDouble name="BehaviourDouble"/>
				<ValueRange name="defaultRange" min="0" max="1"/>
				<ValueRange name="minMax" min="0" max="1"/>
				<ValueRange name="startStop" min="0" max="1"/>
			</ParamRange>
			<ParamRange name="Link 5" T="DOUBLE" default="0" value="0">
				<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
				<BehaviourDouble name="BehaviourDouble"/>
				<ValueRange name="defaultRange" min="0" max="1"/>
				<ValueRange name="minMax" min="0" max="1"/>
				<ValueRange name="startStop" min="0" max="1"/>
			</ParamRange>
			<ParamRange name="Link 6" T="DOUBLE" default="0" value="0">
				<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
				<BehaviourDouble name="BehaviourDouble"/>
				<ValueRange name="defaultRange" min="0" max="1"/>
				<ValueRange name="minMax" min="0" max="1"/>
				<ValueRange name="startStop" min="0" max="1"/>
			</ParamRange>
			<ParamRange name="Link 7" T="DOUBLE" default="0" value="0">
				<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
				<BehaviourDouble name="BehaviourDouble"/>
				<ValueRange name="defaultRange" min="0" max="1"/>
				<ValueRange name="minMax" min="0" max="1"/>
				<ValueRange name="startStop" min="0" max="1"/>
			</ParamRange>
			<ParamRange name="Link 8" T="DOUBLE" default="0" value="0">
				<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
				<BehaviourDouble name="BehaviourDouble"/>
				<ValueRange name="defaultRange" min="0" max="1"/>
				<ValueRange name="minMax" min="0" max="1"/>
				<ValueRange name="startStop" min="0" max="1"/>
			</ParamRange>
		</Params>
		<Transport name="Transport">
			<Params name="Params">
				<ParamRange name="Position" T="DOUBLE" default="0" value="1041.5155208390203825">
					<DurationSource name="DurationSource" defaultDuration="8b" scale="1"/>
					<PhaseSourceTransportTimeline name="PhaseSourceTransportTimeline" phase="0.20830310416780409288" defaultMillisecondsDuration="5000" defaultBeatsDuration="8" hardSynced="1">
						<Params name="Params">
							<ParamRange name="Speed" T="DOUBLE" default="1" value="1">
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0.25"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="0" max="10"/>
								<ValueRange name="minMax" min="0" max="10"/>
								<ValueRange name="startStop" min="0" max="10"/>
							</ParamRange>
							<ParamRange name="Multiplier" altName="Speed" T="DOUBLE" default="1" value="1">
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0.5"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="0" max="16"/>
								<ValueRange name="minMax" min="0" max="16"/>
								<ValueRange name="startStop" min="0" max="16"/>
							</ParamRange>
							<ParamRange name="Interval" T="DOUBLE" default="1" value="1">
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0.5"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="0.125" max="8"/>
								<ValueRange name="minMax" min="0.125" max="8"/>
								<ValueRange name="startStop" min="0.125" max="8"/>
							</ParamRange>
							<ParamRange name="Max Distance" altName="Distance" T="DOUBLE" default="8" value="2">
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0.25"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="0" max="8"/>
								<ValueRange name="minMax" min="0" max="8"/>
								<ValueRange name="startStop" min="0" max="8"/>
							</ParamRange>
							<ParamChoice name="PlayDirection" T="INT32" default="2" value="2" storeChoices="0"/>
							<ParamChoice name="PlayMode" T="INT32" default="0" value="0" storeChoices="0"/>
							<ParamChoice name="PlayModeAway" T="INT32" default="0" value="0" storeChoices="0"/>
							<Param name="DurationIsScalable" altName="Duration Changes With In &amp; Out Points" T="BOOL" default="0" value="0"/>
							<ParamRange name="Duration" T="DOUBLE" default="8" value="8">
								<PhaseSourceStatic name="PhaseSourceStatic" phase="7.6219440074409838815e-06"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="0.0078125" max="1048576"/>
								<ValueRange name="minMax" min="0.0078125" max="1048576"/>
								<ValueRange name="startStop" min="0.0078125" max="1048576"/>
								<ParamChoice name="DurationType" T="INT32" default="2" value="2" storeChoices="0"/>
								<Param name="DurationIsScalable" altName="Duration Changes With In &amp; Out Points" T="BOOL" default="0" value="0"/>
							</ParamRange>
							<ParamChoice name="DurationType" T="INT32" default="2" value="2" storeChoices="0"/>
							<ParamRange name="BPM" T="DOUBLE" default="120" value="120">
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0.20833333333333334259"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="20" max="500"/>
								<ValueRange name="minMax" min="20" max="500"/>
								<ValueRange name="startStop" min="20" max="500"/>
							</ParamRange>
							<ParamChoice name="Syncmode" T="INT32" default="0" value="0" storeChoices="0"/>
							<Param name="TempoSynced" T="BOOL" default="0" value="1"/>
							<ParamChoice name="BeatLoop" T="DOUBLE" default="-1" value="-1" storeChoices="0"/>
							<Param name="Catchup" T="BOOL" default="0" value="0"/>
						</Params>
						<Beats_d name="Beats_d" mode="0" numDetectedBeats="-1" numManualBeats="8" detectedTempo="-1" manualTempo="120" detected="0"/>
					</PhaseSourceTransportTimeline>
					<BehaviourDouble name="BehaviourDouble"/>
					<ValueRange name="defaultRange" min="0" max="5000"/>
					<ValueRange name="minMax" min="0" max="5000"/>
					<ValueRange name="startStop" min="0" max="5000"/>
				</ParamRange>
				<ParamPoints6 name="CuePoints" T="DOUBLE" default="0" value="0">
					<Param name="Position1" T="DOUBLE" default="-1" value="-1"/>
					<Param name="Position2" T="DOUBLE" default="-1" value="-1"/>
					<Param name="Position3" T="DOUBLE" default="-1" value="-1"/>
					<Param name="Position4" T="DOUBLE" default="-1" value="-1"/>
					<Param name="Position5" T="DOUBLE" default="-1" value="-1"/>
					<Param name="Position6" T="DOUBLE" default="-1" value="-1"/>
				</ParamPoints6>
			</Params>
		</Transport>
		<ClipView name="ClipView">
			<FoldParams name="FoldParams">
				<FoldState component="/groupedcomponent/sinewave/bgcolor/paramcolorcomponent/" folded="0"/>
				<FoldState component="/groupedcomponent/sinewave/color/paramcolorcomponent/" folded="0"/>
			</FoldParams>
		</ClipView>
		<VideoTrack name="VideoTrack" manualDuration="0">
			<Params name="Params">
				<ParamRange name="Opacity" T="DOUBLE" default="1" value="1">
					<PhaseSourceStatic name="PhaseSourceStatic" phase="1"/>
					<BehaviourDouble name="BehaviourDouble"/>
					<ValueRange name="defaultRange" min="0" max="1"/>
					<ValueRange name="minMax" min="0" max="1"/>
					<ValueRange name="startStop" min="0" max="1"/>
				</ParamRange>
				<ParamRange name="Width" T="DOUBLE" default="1920" value="1920">
					<PhaseSourceStatic name="PhaseSourceStatic" phase="0.1171875"/>
					<BehaviourDouble name="BehaviourDouble"/>
					<ValueRange name="defaultRange" min="0" max="16384"/>
					<ValueRange name="minMax" min="0" max="16384"/>
					<ValueRange name="startStop" min="0" max="16384"/>
				</ParamRange>
				<ParamRange name="Height" T="DOUBLE" default="1080" value="1080">
					<PhaseSourceStatic name="PhaseSourceStatic" phase="0.06591796875"/>
					<BehaviourDouble name="BehaviourDouble"/>
					<ValueRange name="defaultRange" min="0" max="16384"/>
					<ValueRange name="minMax" min="0" max="16384"/>
					<ValueRange name="startStop" min="0" max="16384"/>
				</ParamRange>
				<Param name="RScale" T="BOOL" default="1" value="1"/>
				<Param name="GScale" T="BOOL" default="1" value="1"/>
				<Param name="BScale" T="BOOL" default="1" value="1"/>
				<Param name="AScale" T="BOOL" default="1" value="1"/>
			</Params>
			<AnimationSettings name="AnimationSettings" uniqueId="1758317086318"/>
			<RenderPass name="RenderPassChain" type="RenderPassChain" uniqueTypeId="RenderPassChain" uniqueId="1758317086373" baseType="RenderPassChain">
				<Params name="Params">
					<Param name="Bypassed" altName="Bypass" T="BOOL" default="0" value="0"/>
				</Params>
				<AnimationSettings name="AnimationSettings" uniqueId="1758317086374"/>
				<RenderPass storage="0" name="Transform" type="TransformEffect" uniqueTypeId="17122039101699797593" uniqueId="1758317086321" baseType="Effect" index="0">
					<Params name="Params">
						<Param name="Bypassed" altName="Bypass" T="BOOL" default="0" value="0"/>
						<ParamRange name="Position X" T="DOUBLE" default="0" value="0">
							<PhaseSourceStatic name="PhaseSourceStatic" phase="0.5"/>
							<BehaviourDouble name="BehaviourDouble"/>
							<ValueRange name="defaultRange" min="-16384" max="16384"/>
							<ValueRange name="minMax" min="-16384" max="16384"/>
							<ValueRange name="startStop" min="-16384" max="16384"/>
						</ParamRange>
						<ParamRange name="Position Y" T="DOUBLE" default="0" value="0">
							<PhaseSourceStatic name="PhaseSourceStatic" phase="0.5"/>
							<BehaviourDouble name="BehaviourDouble"/>
							<ValueRange name="defaultRange" min="-16384" max="16384"/>
							<ValueRange name="minMax" min="-16384" max="16384"/>
							<ValueRange name="startStop" min="-16384" max="16384"/>
						</ParamRange>
						<ParamRange name="Scale" T="DOUBLE" default="100" value="100">
							<PhaseSourceStatic name="PhaseSourceStatic" phase="0.10000000000000000555"/>
							<BehaviourDouble name="BehaviourDouble"/>
							<ValueRange name="defaultRange" min="0" max="1000"/>
							<ValueRange name="minMax" min="0" max="1000"/>
							<ValueRange name="startStop" min="0" max="1000"/>
						</ParamRange>
						<ParamRange name="Scale W" T="DOUBLE" default="100" value="100">
							<PhaseSourceStatic name="PhaseSourceStatic" phase="0.10000000000000000555"/>
							<BehaviourDouble name="BehaviourDouble"/>
							<ValueRange name="defaultRange" min="0" max="1000"/>
							<ValueRange name="minMax" min="0" max="1000"/>
							<ValueRange name="startStop" min="0" max="1000"/>
						</ParamRange>
						<ParamRange name="Scale H" T="DOUBLE" default="100" value="100">
							<PhaseSourceStatic name="PhaseSourceStatic" phase="0.10000000000000000555"/>
							<BehaviourDouble name="BehaviourDouble"/>
							<ValueRange name="defaultRange" min="0" max="1000"/>
							<ValueRange name="minMax" min="0" max="1000"/>
							<ValueRange name="startStop" min="0" max="1000"/>
						</ParamRange>
						<ParamRange name="Rotation X" T="DOUBLE" default="0" value="0">
							<PhaseSourceStatic name="PhaseSourceStatic" phase="0.5"/>
							<BehaviourDouble name="BehaviourDouble"/>
							<ValueRange name="defaultRange" min="-180" max="180"/>
							<ValueRange name="minMax" min="-180" max="180"/>
							<ValueRange name="startStop" min="-180" max="180"/>
						</ParamRange>
						<ParamRange name="Rotation Y" T="DOUBLE" default="0" value="0">
							<PhaseSourceStatic name="PhaseSourceStatic" phase="0.5"/>
							<BehaviourDouble name="BehaviourDouble"/>
							<ValueRange name="defaultRange" min="-180" max="180"/>
							<ValueRange name="minMax" min="-180" max="180"/>
							<ValueRange name="startStop" min="-180" max="180"/>
						</ParamRange>
						<ParamRange name="Rotation Z" T="DOUBLE" default="0" value="0">
							<PhaseSourceStatic name="PhaseSourceStatic" phase="0.5"/>
							<BehaviourDouble name="BehaviourDouble"/>
							<ValueRange name="defaultRange" min="-180" max="180"/>
							<ValueRange name="minMax" min="-180" max="180"/>
							<ValueRange name="startStop" min="-180" max="180"/>
						</ParamRange>
						<ParamRange name="Anchor X" T="DOUBLE" default="0" value="0">
							<PhaseSourceStatic name="PhaseSourceStatic" phase="0.5"/>
							<BehaviourDouble name="BehaviourDouble"/>
							<ValueRange name="defaultRange" min="-8192" max="8192"/>
							<ValueRange name="minMax" min="-8192" max="8192"/>
							<ValueRange name="startStop" min="-8192" max="8192"/>
						</ParamRange>
						<ParamRange name="Anchor Y" T="DOUBLE" default="0" value="0">
							<PhaseSourceStatic name="PhaseSourceStatic" phase="0.5"/>
							<BehaviourDouble name="BehaviourDouble"/>
							<ValueRange name="defaultRange" min="-8192" max="8192"/>
							<ValueRange name="minMax" min="-8192" max="8192"/>
							<ValueRange name="startStop" min="-8192" max="8192"/>
						</ParamRange>
						<ParamRange name="Anchor Z" T="DOUBLE" default="0" value="0">
							<PhaseSourceStatic name="PhaseSourceStatic" phase="0.5"/>
							<BehaviourDouble name="BehaviourDouble"/>
							<ValueRange name="defaultRange" min="-8192" max="8192"/>
							<ValueRange name="minMax" min="-8192" max="8192"/>
							<ValueRange name="startStop" min="-8192" max="8192"/>
						</ParamRange>
					</Params>
					<AnimationSettings name="AnimationSettings" uniqueId="1758317086322"/>
					<View name="View" bCanBeDisabled="0" bCanBeRemoved="0"/>
				</RenderPass>
			</RenderPass>
			<ChoosableMixer name="Blend">
				<Params name="Params">
					<ParamChoice name="Blend Mode" T="UINT64" default="0" value="0" storeChoices="0"/>
				</Params>
				<AnimationSettings name="AnimationSettings" uniqueId="1758317086323"/>
			</ChoosableMixer>
			<PrimarySource>
				<VideoSource storage="0" name="VideoSource" width="1920" height="1080" type="GeneratorVideoSource">
					<RenderPass name="RenderPassChain" type="RenderPassChain" uniqueTypeId="RenderPassChain" uniqueId="1758317086447" baseType="RenderPassChain">
						<Params name="Params">
							<Param name="Bypassed" altName="Bypass" T="BOOL" default="0" value="0"/>
						</Params>
						<AnimationSettings name="AnimationSettings" uniqueId="1758317086448"/>
					</RenderPass>
					<RenderPass name="SineWave" type="SineWave" uniqueTypeId="9011349750094602" uniqueId="1758317086326" baseType="Generator">
						<Params name="Params">
							<Param name="Bypassed" altName="Bypass" T="BOOL" default="0" value="0"/>
							<ParamRange name="Waves" T="DOUBLE" default="2" value="1">
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="1" max="32"/>
								<ValueRange name="minMax" min="1" max="32"/>
								<ValueRange name="startStop" min="1" max="32"/>
							</ParamRange>
							<ParamChoice name="Mode" T="INT32" default="0" value="0" storeChoices="0"/>
							<ParamRange name="Line Width" T="DOUBLE" default="0.2000000000000000111" value="0.22770476534697509097">
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0.219903803380782914"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="0.010000000000000000208" max="1"/>
								<ValueRange name="minMax" min="0.010000000000000000208" max="1"/>
								<ValueRange name="startStop" min="0.010000000000000000208" max="1"/>
							</ParamRange>
							<ParamRange name="Fuzzyness" T="DOUBLE" default="0.080000000000000001665" value="0.38379948843416372695">
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0.38379948843416372695"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="0" max="1"/>
								<ValueRange name="minMax" min="0" max="1"/>
								<ValueRange name="startStop" min="0" max="1"/>
							</ParamRange>
							<ParamChoice name="Direction" T="INT32" default="0" value="0" storeChoices="0"/>
							<Param name="Mirror" T="BOOL" default="1" value="0"/>
							<ParamRange name="Frequency" T="DOUBLE" default="0" value="0.31361209964412817275">
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0.01568060498220640725"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="0" max="20"/>
								<ValueRange name="minMax" min="0" max="20"/>
								<ValueRange name="startStop" min="0" max="20"/>
							</ParamRange>
							<ParamRange name="Main Speed" altName="Speed" T="DOUBLE" default="1" value="1">
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="1" max="20"/>
								<ValueRange name="minMax" min="1" max="20"/>
								<ValueRange name="startStop" min="1" max="20"/>
							</ParamRange>
							<ParamRange name="Modulator" T="DOUBLE" default="4" value="1">
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0.050000000000000002776"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="0" max="20"/>
								<ValueRange name="minMax" min="0" max="20"/>
								<ValueRange name="startStop" min="0" max="20"/>
							</ParamRange>
							<ParamRange name="Modulation Depth" altName="Mod. Depth" T="DOUBLE" default="2" value="0.2342498887900355542">
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0.078083296263345189359"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="0" max="3"/>
								<ValueRange name="minMax" min="0" max="3"/>
								<ValueRange name="startStop" min="0" max="3"/>
							</ParamRange>
							<ParamRange name="Modulator Speed" altName="Mod. Speed" T="DOUBLE" default="1" value="1">
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="1" max="20"/>
								<ValueRange name="minMax" min="1" max="20"/>
								<ValueRange name="startStop" min="1" max="20"/>
							</ParamRange>
							<ParamRange name="Amplitude" T="DOUBLE" default="0.2000000000000000111" value="0.53645001963794269884">
								<DurationSource name="DurationSource" defaultDuration="4b" userDuration="64" scale="1"/>
								<PhaseSourceTimeline name="PhaseSourceTimeline" phase="0.53645001963794269884" defaultMillisecondsDuration="5000" defaultBeatsDuration="64" hardSynced="1">
									<Params name="Params">
										<ParamRange name="Speed" T="DOUBLE" default="1" value="0.0099999999999997330608">
											<PhaseSourceStatic name="PhaseSourceStatic" phase="0.015625000000000482253"/>
											<BehaviourDouble name="BehaviourDouble"/>
											<ValueRange name="defaultRange" min="0" max="10"/>
											<ValueRange name="minMax" min="0" max="10"/>
											<ValueRange name="startStop" min="0" max="10"/>
										</ParamRange>
										<ParamRange name="Multiplier" altName="Speed" T="DOUBLE" default="1" value="1">
											<PhaseSourceStatic name="PhaseSourceStatic" phase="0.5"/>
											<BehaviourDouble name="BehaviourDouble"/>
											<ValueRange name="defaultRange" min="0" max="16"/>
											<ValueRange name="minMax" min="0" max="16"/>
											<ValueRange name="startStop" min="0" max="16"/>
										</ParamRange>
										<ParamRange name="Interval" T="DOUBLE" default="1" value="1">
											<PhaseSourceStatic name="PhaseSourceStatic" phase="0.5"/>
											<BehaviourDouble name="BehaviourDouble"/>
											<ValueRange name="defaultRange" min="0.125" max="8"/>
											<ValueRange name="minMax" min="0.125" max="8"/>
											<ValueRange name="startStop" min="0.125" max="8"/>
										</ParamRange>
										<ParamRange name="Max Distance" altName="Distance" T="DOUBLE" default="64" value="3">
											<PhaseSourceStatic name="PhaseSourceStatic" phase="0.046875"/>
											<BehaviourDouble name="BehaviourDouble"/>
											<ValueRange name="defaultRange" min="0" max="64"/>
											<ValueRange name="minMax" min="0" max="64"/>
											<ValueRange name="startStop" min="0" max="64"/>
										</ParamRange>
										<ParamChoice name="PlayDirection" T="INT32" default="2" value="2" storeChoices="0"/>
										<ParamChoice name="PlayMode" T="INT32" default="0" value="0" storeChoices="0"/>
										<ParamChoice name="PlayModeAway" T="INT32" default="0" value="0" storeChoices="0"/>
										<Param name="DurationIsScalable" altName="Duration Changes With In &amp; Out Points" T="BOOL" default="1" value="0"/>
										<ParamRange name="Duration" T="DOUBLE" default="4" value="64">
											<PhaseSourceStatic name="PhaseSourceStatic" phase="6.1027706124094915907e-05"/>
											<BehaviourDouble name="BehaviourDouble"/>
											<ValueRange name="defaultRange" min="0.0078125" max="1048576"/>
											<ValueRange name="minMax" min="0.0078125" max="1048576"/>
											<ValueRange name="startStop" min="0.0078125" max="1048576"/>
											<ParamChoice name="DurationType" T="INT32" default="2" value="2" storeChoices="0"/>
											<Param name="DurationIsScalable" altName="Duration Changes With In &amp; Out Points" T="BOOL" default="1" value="0"/>
										</ParamRange>
										<ParamChoice name="DurationType" T="INT32" default="2" value="2" storeChoices="0"/>
									</Params>
									<Beats_d name="Beats_d" mode="0" numDetectedBeats="-1" numManualBeats="64" detectedTempo="-1" manualTempo="120" detected="0"/>
								</PhaseSourceTimeline>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="0" max="1"/>
								<ValueRange name="minMax" min="0" max="1"/>
								<ValueRange name="startStop" min="0" max="1"/>
							</ParamRange>
							<ParamRange name="Position" T="DOUBLE" default="0.5" value="0.52992938167259784343">
								<DurationSource name="DurationSource" defaultDuration="4b" userDuration="120" scale="1"/>
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0.52992938167259784343"/>
								<BehaviourDouble name="BehaviourDouble"/>
								<ValueRange name="defaultRange" min="0" max="1"/>
								<ValueRange name="minMax" min="0" max="1"/>
								<ValueRange name="startStop" min="0" max="1"/>
							</ParamRange>
							<ParamColor name="Color" T="COLOR" default="4294967295" value="4283269629" channelmode="0" paletteEnabled="1" color="4283269629" interpolated="0">
								<Params name="Channels">
									<ParamRange name="Red" T="DOUBLE" default="1" value="0.99215686321258544922">
										<PhaseSourceStatic name="PhaseSourceStatic" phase="0.99215686321258544922"/>
										<BehaviourDouble name="BehaviourDouble"/>
										<ValueRange name="defaultRange" min="0" max="1"/>
										<ValueRange name="minMax" min="0" max="1"/>
										<ValueRange name="startStop" min="0" max="1"/>
									</ParamRange>
									<ParamRange name="Green" T="DOUBLE" default="1" value="0.50588238239288330078">
										<PhaseSourceStatic name="PhaseSourceStatic" phase="0.50588238239288330078"/>
										<BehaviourDouble name="BehaviourDouble"/>
										<ValueRange name="defaultRange" min="0" max="1"/>
										<ValueRange name="minMax" min="0" max="1"/>
										<ValueRange name="startStop" min="0" max="1"/>
									</ParamRange>
									<ParamRange name="Blue" T="DOUBLE" default="1" value="0.30588233470916748047">
										<PhaseSourceStatic name="PhaseSourceStatic" phase="0.30588233470916748047"/>
										<BehaviourDouble name="BehaviourDouble"/>
										<ValueRange name="defaultRange" min="0" max="1"/>
										<ValueRange name="minMax" min="0" max="1"/>
										<ValueRange name="startStop" min="0" max="1"/>
									</ParamRange>
									<ParamRange name="Hue" T="DOUBLE" default="0" value="0.048571433871984481812">
										<PhaseSourceStatic name="PhaseSourceStatic" phase="0.048571433871984481812"/>
										<BehaviourDouble name="BehaviourDouble"/>
										<ValueRange name="defaultRange" min="0" max="1"/>
										<ValueRange name="minMax" min="0" max="1"/>
										<ValueRange name="startStop" min="0" max="1"/>
									</ParamRange>
									<ParamRange name="Saturation" T="DOUBLE" default="0" value="0.69169962406158447266">
										<PhaseSourceStatic name="PhaseSourceStatic" phase="0.69169962406158447266"/>
										<BehaviourDouble name="BehaviourDouble"/>
										<ValueRange name="defaultRange" min="0" max="1"/>
										<ValueRange name="minMax" min="0" max="1"/>
										<ValueRange name="startStop" min="0" max="1"/>
									</ParamRange>
									<ParamRange name="Brightness" T="DOUBLE" default="1" value="0.99215686321258544922">
										<PhaseSourceStatic name="PhaseSourceStatic" phase="0.99215686321258544922"/>
										<BehaviourDouble name="BehaviourDouble"/>
										<ValueRange name="defaultRange" min="0" max="1"/>
										<ValueRange name="minMax" min="0" max="1"/>
										<ValueRange name="startStop" min="0" max="1"/>
									</ParamRange>
									<ParamRange name="Alpha" T="DOUBLE" default="1" value="1">
										<PhaseSourceStatic name="PhaseSourceStatic" phase="1"/>
										<BehaviourDouble name="BehaviourDouble"/>
										<ValueRange name="defaultRange" min="0" max="1"/>
										<ValueRange name="minMax" min="0" max="1"/>
										<ValueRange name="startStop" min="0" max="1"/>
									</ParamRange>
								</Params>
								<ColorPalette name="ColorPalette">
									<Params name="Params">
										<ParamChoice name="Colors" T="COLOR" default="4278190335" value="4283335165" storeChoices="1">
											<Choice name="0xf26386ff 2" value="4286997490" enabled="1" active="1" shortName=""/>
											<Choice name="0xf588afff 2" value="4289693941" enabled="1" active="1" shortName=""/>
											<Choice name="0xa4d984ff 2" value="4286896548" enabled="1" active="1" shortName=""/>
											<Choice name="0xfcbc52ff 2" value="4283612412" enabled="1" active="1" shortName=""/>
											<Choice name="0xfd814eff 2" value="4283335165" enabled="1" active="1" shortName=""/>
										</ParamChoice>
									</Params>
								</ColorPalette>
							</ParamColor>
							<ParamColor name="BG Color" T="COLOR" default="0" value="4278190080" channelmode="2" paletteEnabled="1" color="4278190080" interpolated="0">
								<DurationSource name="DurationSource" defaultDuration="5s" scale="1"/>
								<PhaseSourceStatic name="PhaseSourceStatic" phase="0.22399076957295374624"/>
								<BehaviourDouble name="BehaviourDouble">
									<Modifier>
										<ModifierEnvelope name="ModifierEnvelope" altName="Envelope" uniqueId="1744435131272">
											<points>
												<point x="0" y="1" curve="33"/>
												<point x="0.24999999999999997224" y="0" curve="3"/>
												<point x="0.24999999999999997224" y="1" curve="1"/>
												<point x="0.50000000000000011102" y="0" curve="3"/>
												<point x="0.50000000000000011102" y="1" curve="22"/>
												<point x="0.75" y="0" curve="3"/>
												<point x="0.75190114068441049611" y="1" curve="1"/>
												<point x="1" y="0" curve="3"/>
											</points>
										</ModifierEnvelope>
									</Modifier>
								</BehaviourDouble>
								<Params name="Channels">
									<ParamRange name="Red" T="DOUBLE" default="0" value="0">
										<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
										<BehaviourDouble name="BehaviourDouble"/>
										<ValueRange name="defaultRange" min="0" max="1"/>
										<ValueRange name="minMax" min="0" max="1"/>
										<ValueRange name="startStop" min="0" max="1"/>
									</ParamRange>
									<ParamRange name="Green" T="DOUBLE" default="0" value="0">
										<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
										<BehaviourDouble name="BehaviourDouble"/>
										<ValueRange name="defaultRange" min="0" max="1"/>
										<ValueRange name="minMax" min="0" max="1"/>
										<ValueRange name="startStop" min="0" max="1"/>
									</ParamRange>
									<ParamRange name="Blue" T="DOUBLE" default="0" value="0">
										<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
										<BehaviourDouble name="BehaviourDouble"/>
										<ValueRange name="defaultRange" min="0" max="1"/>
										<ValueRange name="minMax" min="0" max="1"/>
										<ValueRange name="startStop" min="0" max="1"/>
									</ParamRange>
									<ParamRange name="Hue" T="DOUBLE" default="0" value="0">
										<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
										<BehaviourDouble name="BehaviourDouble"/>
										<ValueRange name="defaultRange" min="0" max="1"/>
										<ValueRange name="minMax" min="0" max="1"/>
										<ValueRange name="startStop" min="0" max="1"/>
									</ParamRange>
									<ParamRange name="Saturation" T="DOUBLE" default="0" value="0">
										<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
										<BehaviourDouble name="BehaviourDouble"/>
										<ValueRange name="defaultRange" min="0" max="1"/>
										<ValueRange name="minMax" min="0" max="1"/>
										<ValueRange name="startStop" min="0" max="1"/>
									</ParamRange>
									<ParamRange name="Brightness" T="DOUBLE" default="0" value="0">
										<PhaseSourceStatic name="PhaseSourceStatic" phase="0"/>
										<BehaviourDouble name="BehaviourDouble"/>
										<ValueRange name="defaultRange" min="0" max="1"/>
										<ValueRange name="minMax" min="0" max="1"/>
										<ValueRange name="startStop" min="0" max="1"/>
									</ParamRange>
									<ParamRange name="Alpha" T="DOUBLE" default="0" value="1">
										<PhaseSourceStatic name="PhaseSourceStatic" phase="1"/>
										<BehaviourDouble name="BehaviourDouble"/>
										<ValueRange name="defaultRange" min="0" max="1"/>
										<ValueRange name="minMax" min="0" max="1"/>
										<ValueRange name="startStop" min="0" max="1"/>
									</ParamRange>
								</Params>
								<ColorPalette name="ColorPalette">
									<Params name="Params">
										<ParamChoice name="Colors" T="COLOR" default="4278190335" value="4278190080" storeChoices="1">
											<Choice name="Black 2" value="4278190080" enabled="1" active="1" shortName=""/>
											<Choice name="0x962dff 2" value="4281140745" enabled="1" active="1" shortName=""/>
											<Choice name="0x24a58ff 2" value="4283959844" enabled="1" active="1" shortName=""/>
											<Choice name="0x421176ff 2" value="4285927746" enabled="1" active="1" shortName=""/>
											<Choice name="0x611889ff 2" value="4287174753" enabled="1" active="1" shortName=""/>
											<Choice name="0x7d2091ff 2" value="4287701117" enabled="1" active="1" shortName=""/>
											<Choice name="0x992a90ff 2" value="4287638169" enabled="1" active="1" shortName=""/>
											<Choice name="0xb33688ff 2" value="4287116979" enabled="1" active="1" shortName=""/>
											<Choice name="0xcb447cff 2" value="4286334155" enabled="1" active="1" shortName=""/>
											<Choice name="0xe05771ff 2" value="4285618144" enabled="1" active="1" shortName=""/>
											<Choice name="0xf16d6bff 2" value="4285230577" enabled="1" active="1" shortName=""/>
											<Choice name="0xfc886cff 2" value="4285303036" enabled="1" active="1" shortName=""/>
											<Choice name="0xffa777ff 2" value="4286031871" enabled="1" active="1" shortName=""/>
											<Choice name="0xfec78cff 2" value="4287416318" enabled="1" active="1" shortName=""/>
											<Choice name="0xfce6a7ff 2" value="4289193724" enabled="1" active="1" shortName=""/>
											<Choice name="0xfefac2ff 2" value="4290968318" enabled="1" active="1" shortName=""/>
										</ParamChoice>
									</Params>
								</ColorPalette>
							</ParamColor>
						</Params>
						<AnimationSettings name="AnimationSettings" uniqueId="1758317086327">
							<Setting name="Amplitude" flags="8"/>
							<Setting name="Position" flags="9223372036854775809"/>
							<Setting name="Color" flags="9223372036854775809"/>
						</AnimationSettings>
						<View name="View"/>
					</RenderPass>
				</VideoSource>
			</PrimarySource>
		</VideoTrack>
	</Clip>
</Clips>
*/}


                                <span className="city-card__status">{totalContactSubmissions}</span>
                            </div>
                            <div className="city-card__details">
                                <div className="city-card__detail">
                                    {unreadContactSubmissions} unread messages
                                </div>
                            </div>
                        </article>

                        <article className="city-card">
                            <div className="city-card__header">
                                <h2 className="city-card__title">Total Users</h2>
                                <span className="city-card__status">{totalUsers}</span>
                            </div>
                            <div className="city-card__details">
                                <div className="city-card__detail">
                                    {adminUsers} admin users
                                </div>
                            </div>
                        </article>
                    </section>

                    {/* Tab Navigation */}
                    <div className="mb-8">
                        <nav className="flex space-x-4">
                            {[
                                { key: 'overview', label: 'Overview' },
                                { key: 'artists', label: 'Artist Applications' },
                                { key: 'vendors', label: 'Vendor Applications' },
                                { key: 'contacts', label: 'Contact Messages' },
                                { key: 'users', label: 'Users' },
                                { key: 'badges', label: 'Badges' },
                                { key: 'cities', label: 'Data: Cities' },
                                { key: 'venues', label: 'Data: Venues' },
                                { key: 'shows', label: 'Data: Shows' },
                                { key: 'notifications', label: 'Notification Signups' },
                                { key: 'sync', label: 'Sync Eventbrite' },
                                { key: 'maintenance', label: 'Maintenance' },
                                { key: 'settings', label: 'Settings' }
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => setSelectedTab(tab.key as typeof selectedTab)}
                                    className={`px-4 py-2 rounded-lg font-medium transition-colors duration-300 ${selectedTab === tab.key
                                        ? 'bg-pink-500 text-white'
                                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* Tab Content */}
                    <section className="bg-gray-900 rounded-lg p-6">
                        {selectedTab === 'overview' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Dashboard Overview</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="bg-gray-800 rounded-lg p-4">
                                        <h3 className="text-lg font-medium text-white mb-4">Recent Artist Applications</h3>
                                        <div className="space-y-3">
                                            {artistApplications.slice(0, 5).map((app) => (
                                                <div key={app._id} className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-white text-sm">{app.user?.fullName}</p>
                                                        <p className="text-gray-400 text-xs">{app.medium}</p>
                                                    </div>
                                                    <span className={`px-2 py-1 text-xs rounded-full ${app.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                        app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                            app.status === 'under_review' ? 'bg-yellow-100 text-yellow-800' :
                                                                'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {app.status}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="bg-gray-800 rounded-lg p-4">
                                        <h3 className="text-lg font-medium text-white mb-4">Recent Contact Messages</h3>
                                        <div className="space-y-3">
                                            {contactSubmissions.slice(0, 5).map((contact) => (
                                                <div key={contact._id} className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-white text-sm">{contact.name}</p>
                                                        <p className="text-gray-400 text-xs">{contact.subject}</p>
                                                    </div>
                                                    <span className={`px-2 py-1 text-xs rounded-full ${contact.status === 'responded' ? 'bg-green-100 text-green-800' :
                                                        contact.status === 'read' ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {contact.status}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {selectedTab === 'artists' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Artist Applications</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-gray-700">
                                                <th className="pb-3 text-gray-300">Name</th>
                                                <th className="pb-3 text-gray-300">Email</th>
                                                <th className="pb-3 text-gray-300">Medium</th>
                                                <th className="pb-3 text-gray-300">Experience</th>
                                                <th className="pb-3 text-gray-300">Status</th>
                                                <th className="pb-3 text-gray-300">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {artistApplications.map((app) => (
                                                <tr key={app._id} className="border-b border-gray-800">
                                                    <td className="py-3 text-white">{app.user?.fullName}</td>
                                                    <td className="py-3 text-gray-300">{app.user?.email}</td>
                                                    <td className="py-3 text-gray-300">{app.medium}</td>
                                                    <td className="py-3 text-gray-300">{app.experienceLevel}</td>
                                                    <td className="py-3">
                                                        <span className={`px-2 py-1 text-xs rounded-full ${app.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                            app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                                app.status === 'under_review' ? 'bg-yellow-100 text-yellow-800' :
                                                                    'bg-gray-100 text-gray-800'
                                                            }`}>
                                                            {app.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-3">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => setSelectedArtistApp(app)}
                                                                className="btn btn-secondary btn-sm"
                                                            >
                                                                View
                                                            </button>
                                                            <select
                                                                value={app.status}
                                                                onChange={(e) => handleStatusUpdate('artist', app._id, e.target.value)}
                                                                className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
                                                            >
                                                                <option value="pending">Pending</option>
                                                                <option value="under_review">Under Review</option>
                                                                <option value="approved">Approved</option>
                                                                <option value="rejected">Rejected</option>
                                                            </select>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {selectedTab === 'vendors' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Vendor Applications</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-gray-700">
                                                <th className="pb-3 text-gray-300">Name</th>
                                                <th className="pb-3 text-gray-300">Business</th>
                                                <th className="pb-3 text-gray-300">Products</th>
                                                <th className="pb-3 text-gray-300">Booth Size</th>
                                                <th className="pb-3 text-gray-300">Status</th>
                                                <th className="pb-3 text-gray-300">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {vendorApplications.map((app) => (
                                                <tr key={app._id} className="border-b border-gray-800">
                                                    <td className="py-3 text-white">{app.user?.fullName}</td>
                                                    <td className="py-3 text-gray-300">{app.businessName}</td>
                                                    <td className="py-3 text-gray-300">{app.productDescription}</td>
                                                    <td className="py-3 text-gray-300">{app.boothSizeNeeded}</td>
                                                    <td className="py-3">
                                                        <span className={`px-2 py-1 text-xs rounded-full ${app.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                            app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                                app.status === 'under_review' ? 'bg-yellow-100 text-yellow-800' :
                                                                    'bg-gray-100 text-gray-800'
                                                            }`}>
                                                            {app.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-3">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => setSelectedVendorApp(app as unknown as SelectedVendorApp)}
                                                                className="btn btn-secondary btn-sm"
                                                            >
                                                                View
                                                            </button>
                                                            <select
                                                                value={app.status}
                                                                onChange={(e) => handleStatusUpdate('vendor', app._id, e.target.value)}
                                                                className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
                                                            >
                                                                <option value="pending">Pending</option>
                                                                <option value="under_review">Under Review</option>
                                                                <option value="approved">Approved</option>
                                                                <option value="rejected">Rejected</option>
                                                            </select>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {selectedTab === 'contacts' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Contact Messages</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-gray-700">
                                                <th className="pb-3 text-gray-300">Name</th>
                                                <th className="pb-3 text-gray-300">Email</th>
                                                <th className="pb-3 text-gray-300">Subject</th>
                                                <th className="pb-3 text-gray-300">Message</th>
                                                <th className="pb-3 text-gray-300">Status</th>
                                                <th className="pb-3 text-gray-300">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {contactSubmissions.map((contact) => (
                                                <tr key={contact._id} className="border-b border-gray-800">
                                                    <td className="py-3 text-white">{contact.name}</td>
                                                    <td className="py-3 text-gray-300">{contact.email}</td>
                                                    <td className="py-3 text-gray-300">{contact.subject}</td>
                                                    <td className="py-3 text-gray-300 max-w-xs truncate">{contact.message}</td>
                                                    <td className="py-3">
                                                        <span className={`px-2 py-1 text-xs rounded-full ${contact.status === 'responded' ? 'bg-green-100 text-green-800' :
                                                            contact.status === 'read' ? 'bg-yellow-100 text-yellow-800' :
                                                                'bg-gray-100 text-gray-800'
                                                            }`}>
                                                            {contact.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-3">
                                                        <select
                                                            value={contact.status}
                                                            onChange={(e) => handleStatusUpdate('contact', contact._id, e.target.value)}
                                                            className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
                                                        >
                                                            <option value="new">New</option>
                                                            <option value="read">Read</option>
                                                            <option value="responded">Responded</option>
                                                        </select>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {selectedTab === 'users' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">User Management</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-gray-700">
                                                <th className="pb-3 text-gray-300">Name</th>
                                                <th className="pb-3 text-gray-300">Email</th>
                                                <th className="pb-3 text-gray-300">Role</th>
                                                <th className="pb-3 text-gray-300">Joined</th>
                                                <th className="pb-3 text-gray-300">Applications</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {allUsers?.page?.map((user) => {
                                                const userArtistApps = artistApplications?.filter(app => app.userId === user._id).length || 0;
                                                const userVendorApps = vendorApplications?.filter(app => app.userId === user._id).length || 0;

                                                return (
                                                    <tr key={user._id} className="border-b border-gray-800">
                                                        <td className="py-3 text-white">{user.fullName}</td>
                                                        <td className="py-3 text-gray-300">{user.email}</td>
                                                        <td className="py-3">
                                                            <select
                                                                value={user.role}
                                                                onChange={(e) => updateUserRoleMutation({ userId: user._id, newRole: e.target.value as 'user' | 'attendee' | 'artist' | 'vendor' | 'crew' | 'staff' | 'admin' })}
                                                                className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
                                                            >
                                                                <option value="user">user</option>
                                                                <option value="attendee">attendee</option>
                                                                <option value="artist">artist</option>
                                                                <option value="vendor">vendor</option>
                                                                <option value="crew">crew</option>
                                                                <option value="staff">staff</option>
                                                                <option value="admin">admin</option>
                                                            </select>
                                                        </td>
                                                        <td className="py-3 text-gray-300">
                                                            {new Date(user._creationTime).toLocaleDateString()}
                                                        </td>
                                                        <td className="py-3 text-gray-300">
                                                            {userArtistApps + userVendorApps} total
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {selectedTab === 'badges' && (
                            <div>



                                <h2 className="text-2xl font-bold text-white mb-6">Badge Management</h2>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <BadgeStats />
                                    <BadgeLeaderboard limit={15} />
                                </div>

                                <div className="mt-6">
                                    <BadgesManagerPanel />
                                </div>

                            </div>
                        )}

                        {selectedTab === 'cities' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Manage Cities</h2>
                                <p className="text-gray-300 mb-6">
                                    Control which cities are currently accepting applications. When enabled, the city will appear on the Apply page.
                                </p>


                                <DataManagerCitiesForm />

                                <div className="bg-gray-800 rounded-lg p-6">
                                    <div className="grid gap-4">
                                        {allCities?.map((city) => (
                                            <div key={city._id} className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
                                                <div>
                                                    <h3 className="text-white font-medium">{city.name}, {city.state}</h3>
                                                    <p className="text-gray-400 text-sm">
                                                        {city.showsPerYear} shows per year • {city.isActive ? 'Active' : 'Inactive'}
                                                    </p>
                                                </div>
                                                <div className="flex items-center space-x-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${city.acceptingApplications
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-red-100 text-red-800'
                                                        }`}>
                                                        {city.acceptingApplications ? 'Accepting Applications' : 'Not Accepting'}
                                                    </span>
                                                    <button
                                                        onClick={() => toggleCityApplications({
                                                            cityId: city._id,
                                                            acceptingApplications: !city.acceptingApplications
                                                        })}
                                                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${city.acceptingApplications
                                                            ? 'bg-red-600 hover:bg-red-700 text-white'
                                                            : 'bg-green-600 hover:bg-green-700 text-white'
                                                            }`}
                                                    >
                                                        {city.acceptingApplications ? 'Disable' : 'Enable'}
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}


                        {selectedTab === 'venues' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Manage Venues</h2>
                                <DataManagerVenues />
                            </div>
                        )}

                        {selectedTab === 'shows' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Manage Shows</h2>
                                <DataManagerShows />
                            </div>
                        )}

                        {selectedTab === 'notifications' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Notification Signups</h2>

                                {/* Stats Overview */}
                                {notificationStats && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                                        {notificationStats.map((stat) => (
                                            <div key={stat.cityId} className="bg-gray-800 rounded-lg p-6">
                                                <h3 className="text-white font-medium mb-2">{stat.city}</h3>
                                                <div className="space-y-1 text-sm">
                                                    <p className="text-gray-300">Total: {stat.total}</p>
                                                    <p className="text-blue-400">Artists: {stat.artist}</p>
                                                    <p className="text-purple-400">Vendors: {stat.vendor}</p>
                                                    <p className="text-green-400">Notified: {stat.notified}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* All Signups Table */}
                                <div className="bg-gray-800 rounded-lg p-6">
                                    <h3 className="text-white font-medium mb-4">All Notification Signups</h3>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <thead>
                                                <tr className="border-b border-gray-700">
                                                    <th className="text-gray-300 font-medium py-3 px-4">Email</th>
                                                    <th className="text-gray-300 font-medium py-3 px-4">City</th>
                                                    <th className="text-gray-300 font-medium py-3 px-4">Type</th>
                                                    <th className="text-gray-300 font-medium py-3 px-4">Submitted</th>
                                                    <th className="text-gray-300 font-medium py-3 px-4">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {notificationSignups?.map((signup) => (
                                                    <tr key={signup._id} className="border-b border-gray-700 hover:bg-gray-700">
                                                        <td className="py-3 px-4 text-white">{signup.email}</td>
                                                        <td className="py-3 px-4 text-gray-300">{signup.city}</td>
                                                        <td className="py-3 px-4">
                                                            <div className="flex space-x-2">
                                                                {signup.artist && (
                                                                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">Artist</span>
                                                                )}
                                                                {signup.vendor && (
                                                                    <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">Vendor</span>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-4 text-gray-300">
                                                            {new Date(signup.submittedAt).toLocaleDateString()}
                                                        </td>
                                                        <td className="py-3 px-4">
                                                            <span className={`px-2 py-1 text-xs rounded ${signup.notified
                                                                ? 'bg-green-100 text-green-800'
                                                                : 'bg-yellow-100 text-yellow-800'
                                                                }`}>
                                                                {signup.notified ? 'Notified' : 'Pending'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}

                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {selectedTab === 'sync' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Sync Eventbrite</h2>
                                {!integrationStatus?.configured && (
                                    <p className="text-yellow-400 text-sm mb-4">Add your Eventbrite token in Settings first.</p>
                                )}
                                <div className="flex flex-wrap items-center gap-3 mb-6">
                                    <button
                                        disabled={!integrationStatus?.configured || checking}
                                        onClick={async () => {
                                            try {
                                                setChecking(true);
                                                const data = await listOrgEvents({});
                                                setEventsPreview(data.events ?? []);
                                            } finally {
                                                setChecking(false);
                                            }
                                        }}
                                        className={`px-4 py-2 rounded-lg font-medium ${checking ? 'bg-gray-700' : 'bg-blue-600 hover:bg-blue-700'} text-white`}
                                    >
                                        {checking ? 'Checking…' : 'Check for Org Events'}
                                    </button>
                                    <button
                                        disabled={!integrationStatus?.configured || syncing}
                                        onClick={async () => {
                                            try {
                                                setSyncing(true);
                                                const res = await syncNewEvents({});
                                                alert(`Imported ${res.createdCount} new events`);
                                            } catch (e) {
                                                console.error(e);
                                                alert('Sync failed');
                                            } finally {
                                                setSyncing(false);
                                            }
                                        }}
                                        className={`px-4 py-2 rounded-lg font-medium ${syncing ? 'bg-gray-700' : 'bg-green-600 hover:bg-green-700'} text-white`}
                                    >
                                        {syncing ? 'Syncing…' : 'Import New Events'}
                                    </button>
                                    <button
                                        disabled={!integrationStatus?.configured || syncingAvail}
                                        onClick={async () => {
                                            try {
                                                setSyncingAvail(true);
                                                const res = await refreshAvailability({});
                                                alert(`Refreshed availability for ${res.updatedCount} upcoming shows`);
                                            } catch (e) {
                                                console.error(e);
                                                alert('Availability refresh failed');
                                            } finally {
                                                setSyncingAvail(false);
                                            }
                                        }}
                                        className={`px-4 py-2 rounded-lg font-medium ${syncingAvail ? 'bg-gray-700' : 'bg-purple-600 hover:bg-purple-700'} text-white`}
                                    >
                                        {syncingAvail ? 'Refreshing…' : 'Refresh Ticket Availability'}
                                    </button>
                                </div>
                                {eventsPreview && (
                                    <div className="bg-gray-800 rounded-lg p-4">
                                        <h3 className="text-white font-medium mb-2">Organization Events Preview</h3>
                                        <p className="text-gray-400 text-sm mb-3">Found {eventsPreview.length} events from Eventbrite.</p>
                                        <ul className="space-y-2 max-h-64 overflow-auto pr-2">
                                            {eventsPreview.map((ev: { id: string; name: string | null; venue: { city: string | null } | null }) => (
                                                <li key={ev.id} className="text-sm text-gray-300 flex justify-between gap-4">
                                                    <span className="truncate">{ev.name || ev.id}</span>
                                                    <span className="text-gray-500">{ev.venue?.city ?? 'Unknown City'}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}

                        {selectedTab === 'maintenance' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Maintenance</h2>
                                <p className="text-gray-400 text-sm mb-4">Normalize and merge duplicate Cities and Venues. This operation reassigns references safely before deleting duplicates.</p>
                                <div className="flex items-center gap-3 mb-6">
                                    <button
                                        disabled={maintainingCities}
                                        onClick={async () => {
                                            if (!confirm('Normalize & deduplicate Cities? This will merge duplicates and update references.')) return;
                                            try {
                                                setMaintainingCities(true);
                                                const res = await normalizeCities({});
                                                alert(`Cities: patched=${res.patched ?? 0}, reassigned=${res.reassigned ?? 0}, removed=${res.removed ?? 0}`);
                                            } catch (e) {
                                                console.error(e);
                                                alert('City maintenance failed');
                                            } finally {
                                                setMaintainingCities(false);
                                            }
                                        }}
                                        className={`px-4 py-2 rounded-lg font-medium ${maintainingCities ? 'bg-gray-700' : 'bg-indigo-600 hover:bg-indigo-700'} text-white`}
                                    >
                                        {maintainingCities ? 'Working…' : 'Normalize & Deduplicate Cities'}
                                    </button>

                                    <button
                                        disabled={maintainingVenues}
                                        onClick={async () => {
                                            if (!confirm('Normalize & deduplicate Venues? This will merge duplicates and update references.')) return;
                                            try {
                                                setMaintainingVenues(true);
                                                const res = await normalizeVenues({});
                                                alert(`Venues: normalized=${res.normalized ?? 0}, reassignedShows=${res.reassignedShows ?? 0}, removedDuplicates=${res.removedDuplicates ?? 0}`);
                                            } catch (e) {
                                                console.error(e);
                                                alert('Venue maintenance failed');
                                            } finally {
                                                setMaintainingVenues(false);
                                            }
                                        }}
                                        className={`px-4 py-2 rounded-lg font-medium ${maintainingVenues ? 'bg-gray-700' : 'bg-purple-600 hover:bg-purple-700'} text-white`}
                                    >
                                        {maintainingVenues ? 'Working…' : 'Normalize & Deduplicate Venues'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {selectedTab === 'settings' && (
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-6">Settings</h2>
                                <div className="bg-gray-800 rounded-lg p-6 max-w-2xl">
                                    <h3 className="text-white font-medium mb-2">Eventbrite Integration</h3>
                                    <p className="text-gray-400 text-sm mb-4">Configure your Eventbrite Personal OAuth token for server-side syncing. The token is stored securely and never sent back to clients.</p>

                                    <div className="mb-4">
                                        <span className="text-sm text-gray-300">Status: </span>
                                        <span className={`text-sm font-medium ${integrationStatus?.configured ? 'text-green-400' : 'text-red-400'}`}>
                                            {integrationStatus?.configured ? 'Configured' : 'Not Configured'}
                                        </span>
                                        {integrationStatus?.updatedAt && (
                                            <span className="text-xs text-gray-400 ml-2">(updated {new Date(integrationStatus.updatedAt).toLocaleString()})</span>
                                        )}
                                    </div>

                                    <form
                                        onSubmit={async (e) => {
                                            e.preventDefault();
                                            try {
                                                await setEventbriteSettings({ token: ebToken, organizationId: ebOrgId || undefined });
                                                setEbToken('');
                                                setEbOrgId('');
                                                alert('Eventbrite settings saved');
                                            } catch (e) {
                                                console.error(e);
                                                alert('Failed to save settings');
                                            }
                                        }}
                                        className="space-y-4"
                                    >
                                        <div>
                                            <label className="block text-sm text-gray-300 mb-1">Personal OAuth Token</label>
                                            <input
                                                type="password"
                                                className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white"
                                                placeholder="EB Personal OAuth token"
                                                value={ebToken}
                                                onChange={(e) => setEbToken(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-300 mb-1">Organization ID (optional)</label>
                                            <input
                                                type="text"
                                                className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white"
                                                placeholder="e.g. 1234567890"
                                                value={ebOrgId}
                                                onChange={(e) => setEbOrgId(e.target.value)}
                                            />
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {selectedArtistApp && false && (
                                                <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setSelectedArtistApp(null); }}>
                                                    <div className="modal relative">
                                                        <div className="modal-header">
                                                            <h3 className="modal-title">Artist Application</h3>
                                                            <button className="modal-close" onClick={() => setSelectedArtistApp(null)}>×</button>
                                                        </div>
                                                        <div className="modal-body relative">
                                                            {(selectedArtistApp && (selectedArtistApp!.status === 'approved' || selectedArtistApp!.status === 'rejected')) && (
                                                                <div className={`absolute top-4 right-4 rotate-12 text-2xl font-extrabold tracking-widest opacity-70 ${selectedArtistApp!.status === 'approved' ? 'text-green-500' : 'text-red-500'}`} aria-hidden>
                                                                    {selectedArtistApp!.status === 'approved' ? 'APPROVED' : 'REJECTED'}
                                                                </div>
                                                            )}

                                                            <div className="space-y-2 text-sm">
                                                                <p><span className="text-gray-400">Name:</span> <span className="text-white">{selectedArtistApp!.user?.fullName || `${selectedArtistApp!.firstName ?? ''} ${selectedArtistApp!.lastName ?? ''}`.trim()}</span></p>
                                                                <p><span className="text-gray-400">Email:</span> <span className="text-white">{selectedArtistApp!.user?.email || selectedArtistApp!.email}</span></p>
                                                                <p><span className="text-gray-400">Show:</span> <span className="text-white">{selectedArtistApp!.show?.title || String(selectedArtistApp!.showId)}</span></p>
                                                                <p><span className="text-gray-400">Submitted:</span> <span className="text-white">{new Date(selectedArtistApp!.submittedAt).toLocaleString()}</span></p>
                                                                <hr className="divider" />
                                                                <p><span className="text-gray-400">Alias:</span> <span className="text-white">{selectedArtistApp!.artistAlias ?? '—'}</span></p>
                                                                <p><span className="text-gray-400">Location:</span> <span className="text-white">{selectedArtistApp!.location ?? '—'}</span></p>
                                                                <p><span className="text-gray-400">Medium:</span> <span className="text-white">{selectedArtistApp!.medium}</span></p>
                                                                <p><span className="text-gray-400">Experience:</span> <span className="text-white">{selectedArtistApp!.experienceLevel}</span></p>
                                                                <p><span className="text-gray-400">Artist Statement:</span></p>
                                                                <p className="text-white whitespace-pre-wrap leading-relaxed">{selectedArtistApp!.artistStatement}</p>
                                                                {selectedArtistApp!.specialRequirements && (
                                                                    <>
                                                                        <p><span className="text-gray-400">Special Requirements:</span></p>
                                                                        <p className="text-white whitespace-pre-wrap">{selectedArtistApp!.specialRequirements}</p>
                                                                    </>
                                                                )}

                                                                <div className="mt-4">
                                                                    <label className="block text-xs text-gray-400 mb-1">Status</label>
                                                                    <select
                                                                        value={selectedArtistApp!.status}
                                                                        onChange={async (e) => {
                                                                            const newVal = e.target.value as SelectedArtistApp["status"];
                                                                            await handleStatusUpdate('artist', selectedArtistApp!._id as unknown as Id<'artistApplications'>, newVal);
                                                                            setSelectedArtistApp({ ...selectedArtistApp!, status: newVal });
                                                                        }}
                                                                        className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
                                                                    >
                                                                        <option value="pending">Pending</option>
                                                                        <option value="under_review">Under Review</option>
                                                                        <option value="approved">Approved</option>
                                                                        <option value="rejected">Rejected</option>
                                                                    </select>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="modal-footer">
                                                            <button className="btn btn-secondary" onClick={() => setSelectedArtistApp(null)}>Close</button>
                                                            <button
                                                                className="btn btn-primary"
                                                                onClick={() => {
                                                                    const app = selectedArtistApp!;
                                                                    const w = window.open('', '_blank');
                                                                    if (!w) return;
                                                                    const stamp = app.status === 'approved' ? 'APPROVED' : app.status === 'rejected' ? 'REJECTED' : '';
                                                                    const stampColor = app.status === 'approved' ? '#22c55e' : app.status === 'rejected' ? '#ef4444' : '#999999';
                                                                    w.document.write(`<!doctype html><html><head><meta charset="utf-8" />
                                                <title>Artist Application</title>
                                                <style>
                                                    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; color: #111827; }
                                                    .wrap { max-width: 720px; margin: 40px auto; padding: 24px; border: 2px solid #e5e7eb; }
                                                    h1 { font-size: 22px; margin: 0 0 12px; }
                                                    .meta { color: #6b7280; font-size: 12px; margin-bottom: 12px; }
                                                    .row { margin: 8px 0; }
                                                    .label { color: #6b7280; font-size: 12px; display:block; }
                                                    .value { font-size: 14px; }
                                                    .section-title { margin: 16px 0 8px; font-weight: 700; }
                                                    .stamp { position: absolute; top: 24px; right: 24px; transform: rotate(12deg); font-weight: 900; color: ${stampColor}; opacity: 0.7; font-size: 24px; }
                                                    @media print { .no-print { display: none; } }
                                                </style></head><body>
                                                <div class="wrap">
                                                    ${stamp ? `<div class="stamp">${stamp}</div>` : ''}
                                                    <h1>Artist Application</h1>
                                                    <div class="meta">Submitted ${new Date(app.submittedAt).toLocaleString()}</div>
                                                    <div class="row"><span class="label">Name</span><div class="value">${app.user?.fullName || `${app.firstName ?? ''} ${app.lastName ?? ''}`}</div></div>
                                                    <div class="row"><span class="label">Email</span><div class="value">${app.user?.email || app.email || ''}</div></div>
                                                    <div class="row"><span class="label">Show</span><div class="value">${app.show?.title || String(app.showId)}</div></div>
                                                    <div class="row"><span class="label">Alias</span><div class="value">${app.artistAlias ?? '—'}</div></div>
                                                    <div class="row"><span class="label">Location</span><div class="value">${app.location ?? '—'}</div></div>
                                                    <div class="row"><span class="label">Medium</span><div class="value">${app.medium}</div></div>
                                                    <div class="row"><span class="label">Experience</span><div class="value">${app.experienceLevel}</div></div>
                                                    <div class="section-title">Artist Statement</div>
                                                    <div class="value">${(app.artistStatement || '').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>')}</div>
                                                    ${app.specialRequirements ? `<div class="section-title">Special Requirements</div><div class="value">${(app.specialRequirements || '').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>')}</div>` : ''}
                                                </div>
                                                <script>window.onload = () => { window.print(); };<\/script>
                                                </body></html>`);
                                                                    w.document.close();
                                                                    w.focus();
                                                                }}
                                                            >
                                                                Save as PDF
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            <button type="submit" className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-700 text-white font-medium">Save</button>
                                            {integrationStatus?.configured && (
                                                <span className="text-xs text-gray-400">A token is already configured; saving will replace it.</span>
                                            )}
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}
                    </section>
                    {selectedArtistApp && (
                        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setSelectedArtistApp(null); }}>
                            <div className="modal relative">
                                <div className="modal-header">
                                    <h3 className="modal-title">Artist Application</h3>
                                    <button className="modal-close" onClick={() => setSelectedArtistApp(null)}>×</button>
                                </div>
                                <div className="modal-body relative">
                                    {(selectedArtistApp.status === 'approved' || selectedArtistApp.status === 'rejected') && (
                                        <div className={`absolute top-4 right-4 rotate-12 text-2xl font-extrabold tracking-widest opacity-70 ${selectedArtistApp.status === 'approved' ? 'text-green-500' : 'text-red-500'}`} aria-hidden>
                                            {selectedArtistApp.status === 'approved' ? 'APPROVED' : 'REJECTED'}
                                        </div>
                                    )}

                                    <div className="space-y-2 text-sm">
                                        <p><span className="text-gray-400">Name:</span> <span className="text-white">{selectedArtistApp.user?.fullName || `${selectedArtistApp.firstName ?? ''} ${selectedArtistApp.lastName ?? ''}`.trim()}</span></p>
                                        <p><span className="text-gray-400">Email:</span> <span className="text-white">{selectedArtistApp.user?.email || selectedArtistApp.email}</span></p>
                                        <p><span className="text-gray-400">Show:</span> <span className="text-white">{selectedArtistApp.show?.title || String(selectedArtistApp.showId)}</span></p>
                                        <p><span className="text-gray-400">Submitted:</span> <span className="text-white">{new Date(selectedArtistApp.submittedAt).toLocaleString()}</span></p>
                                        <hr className="divider" />
                                        <p><span className="text-gray-400">Alias:</span> <span className="text-white">{selectedArtistApp.artistAlias ?? '—'}</span></p>
                                        <p><span className="text-gray-400">Location:</span> <span className="text-white">{selectedArtistApp.location ?? '—'}</span></p>
                                        <p><span className="text-gray-400">Medium:</span> <span className="text-white">{selectedArtistApp.medium}</span></p>
                                        <p><span className="text-gray-400">Experience:</span> <span className="text-white">{selectedArtistApp.experienceLevel}</span></p>
                                        <p><span className="text-gray-400">Artist Statement:</span></p>
                                        <p className="text-white whitespace-pre-wrap leading-relaxed">{selectedArtistApp.artistStatement}</p>
                                        {selectedArtistApp.specialRequirements && (
                                            <>
                                                <p><span className="text-gray-400">Special Requirements:</span></p>
                                                <p className="text-white whitespace-pre-wrap">{selectedArtistApp.specialRequirements}</p>
                                            </>
                                        )}

                                        <div className="mt-4">
                                            <label className="block text-xs text-gray-400 mb-1">Status</label>
                                            <select
                                                value={selectedArtistApp.status}
                                                onChange={async (e) => {
                                                    const newVal = e.target.value as SelectedArtistApp["status"];
                                                    await handleStatusUpdate('artist', selectedArtistApp._id as unknown as Id<'artistApplications'>, newVal);
                                                    setSelectedArtistApp({ ...selectedArtistApp, status: newVal });
                                                }}
                                                className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="under_review">Under Review</option>
                                                <option value="approved">Approved</option>
                                                <option value="rejected">Rejected</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button className="btn btn-secondary" onClick={() => setSelectedArtistApp(null)}>Close</button>
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => {
                                            const app = selectedArtistApp;
                                            const w = window.open('', '_blank');
                                            if (!w) return;
                                            const stamp = app.status === 'approved' ? 'APPROVED' : app.status === 'rejected' ? 'REJECTED' : '';
                                            const stampColor = app.status === 'approved' ? '#22c55e' : app.status === 'rejected' ? '#ef4444' : '#999999';
                                            w.document.write(`<!doctype html><html><head><meta charset="utf-8" />
                                                <title>Artist Application</title>
                                                <style>
                                                    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; color: #111827; }
                                                    .wrap { max-width: 720px; margin: 40px auto; padding: 24px; border: 2px solid #e5e7eb; }
                                                    h1 { font-size: 22px; margin: 0 0 12px; }
                                                    .meta { color: #6b7280; font-size: 12px; margin-bottom: 12px; }
                                                    .row { margin: 8px 0; }
                                                    .label { color: #6b7280; font-size: 12px; display:block; }
                                                    .value { font-size: 14px; }
                                                    .section-title { margin: 16px 0 8px; font-weight: 700; }
                                                    .stamp { position: absolute; top: 24px; right: 24px; transform: rotate(12deg); font-weight: 900; color: ${stampColor}; opacity: 0.7; font-size: 24px; }
                                                    @media print { .no-print { display: none; } }
                                                </style></head><body>
                                                <div class="wrap">
                                                    ${stamp ? `<div class="stamp">${stamp}</div>` : ''}
                                                    <h1>Artist Application</h1>
                                                    <div class="meta">Submitted ${new Date(app.submittedAt).toLocaleString()}</div>
                                                    <div class="row"><span class="label">Name</span><div class="value">${app.user?.fullName || `${app.firstName ?? ''} ${app.lastName ?? ''}`}</div></div>
                                                    <div class="row"><span class="label">Email</span><div class="value">${app.user?.email || app.email || ''}</div></div>
                                                    <div class="row"><span class="label">Show</span><div class="value">${app.show?.title || String(app.showId)}</div></div>
                                                    <div class="row"><span class="label">Alias</span><div class="value">${app.artistAlias ?? '—'}</div></div>
                                                    <div class="row"><span class="label">Location</span><div class="value">${app.location ?? '—'}</div></div>
                                                    <div class="row"><span class="label">Medium</span><div class="value">${app.medium}</div></div>
                                                    <div class="row"><span class="label">Experience</span><div class="value">${app.experienceLevel}</div></div>
                                                    <div class="section-title">Artist Statement</div>
                                                    <div class="value">${(app.artistStatement || '').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>')}</div>
                                                    ${app.specialRequirements ? `<div class="section-title">Special Requirements</div><div class="value">${(app.specialRequirements || '').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>')}</div>` : ''}
                                                </div>
                                                <script>window.onload = () => { window.print(); };<\/script>
                                                </body></html>`);
                                            w.document.close();
                                            w.focus();
                                        }}
                                    >
                                        Save as PDF
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedVendorApp && (
                        <WindowModal
                            open={!!selectedVendorApp}
                            title={`Vendor Application — ${selectedVendorApp.user?.fullName ?? ''}`}
                            onClose={() => setSelectedVendorApp(null)}
                            onMinimize={() => {
                                const id = String(selectedVendorApp!._id);
                                const label = selectedVendorApp!.user?.fullName || selectedVendorApp!.businessName || 'Vendor';
                                setDockItems((items) => {
                                    if (items.find((it) => it.id === id)) return items;
                                    return [
                                        ...items.slice(-9),
                                        {
                                            id, label: `Vendor: ${label}`, onRestore: () => {
                                                setSelectedVendorApp(selectedVendorApp);
                                                setDockItems((xs) => xs.filter((x) => x.id !== id));
                                            }
                                        }
                                    ];
                                });
                                setSelectedVendorApp(null);
                            }}
                        >
                            <div className="space-y-3 text-sm">
                                <p><span className="text-gray-400">Name:</span> <span className="text-white">{selectedVendorApp.user?.fullName}</span></p>
                                <p><span className="text-gray-400">Email:</span> <span className="text-white">{selectedVendorApp.user?.email}</span></p>
                                <p><span className="text-gray-400">Business:</span> <span className="text-white">{selectedVendorApp.businessName ?? '—'}</span></p>
                                <p><span className="text-gray-400">Products:</span></p>
                                <p className="text-white whitespace-pre-wrap leading-relaxed">{selectedVendorApp.productDescription ?? '—'}</p>
                                <p><span className="text-gray-400">Booth Size:</span> <span className="text-white">{selectedVendorApp.boothSizeNeeded ?? '—'}</span></p>
                                <p><span className="text-gray-400">Show:</span> <span className="text-white">{selectedVendorApp.show?.title || String(selectedVendorApp.showId)}</span></p>
                                <p><span className="text-gray-400">Submitted:</span> <span className="text-white">{new Date(selectedVendorApp.submittedAt).toLocaleString()}</span></p>
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Status</label>
                                    <select
                                        value={selectedVendorApp.status}
                                        onChange={async (e) => {
                                            const newVal = e.target.value as SelectedVendorApp["status"];
                                            await handleStatusUpdate('vendor', selectedVendorApp._id as unknown as Id<'vendorApplications'>, newVal);
                                            setSelectedVendorApp({ ...selectedVendorApp, status: newVal });
                                        }}
                                        className="bg-gray-800 text-white text-sm rounded px-2 py-1 border border-gray-600"
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="under_review">Under Review</option>
                                        <option value="approved">Approved</option>
                                        <option value="rejected">Rejected</option>
                                    </select>
                                </div>
                            </div>
                        </WindowModal>
                    )}

                    <ModalDock items={dockItems} />


                </div>
            </div >
        </div >
    );
}