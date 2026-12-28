#include "Vale.h"
#include "Camera/CameraActor.h"
#include "Engine/Canvas.h"
#include "Engine/World.h"
#include "Engine/StaticMeshActor.h"
#include "Engine/StaticMesh.h"
#include "Engine/DirectionalLight.h"
#include "Components/StaticMeshComponent.h"
#include "Components/LightComponent.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Net/UnrealNetwork.h"
#include "Kismet/GameplayStatics.h"

IMPLEMENT_PRIMARY_GAME_MODULE(FDefaultGameModuleImpl,Hearthvale,"Hearthvale");
static const TCHAR* Classes[]={TEXT("Warrior"),TEXT("Ranger"),TEXT("Mage"),TEXT("Rogue"),TEXT("Cleric")};
AValeMode::AValeMode(){
 GameStateClass=AValeState::StaticClass();
 PlayerControllerClass=AValeController::StaticClass();
 HUDClass=AValeHud::StaticClass();
 DefaultPawnClass=nullptr;
}
void AValeState::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const {
 Super::GetLifetimeReplicatedProps(OutLifetimeProps);
 DOREPLIFETIME(AValeState,Wood);
 DOREPLIFETIME(AValeState,Stone);
 DOREPLIFETIME(AValeState,Built);
}
void AValeController::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const {
 Super::GetLifetimeReplicatedProps(OutLifetimeProps);
 DOREPLIFETIME(AValeController,ClassIndex);
}
static AStaticMeshActor* Shape(UWorld* W,const TCHAR* Name,FVector Position,FVector Scale,uint32 RGB){
 FString Path=FString::Printf(TEXT("/Engine/BasicShapes/%s.%s"),Name,Name);
 bool Rock=FCString::Strcmp(Name,TEXT("Rock"))==0;
 UStaticMesh* Mesh=nullptr;
 if(Rock) Mesh=LoadObject<UStaticMesh>(nullptr,TEXT("/Game/FreePack-RocksStylized/Meshes/SM_Rock_01.SM_Rock_01"));
 if(!Mesh){
  if(Rock) Path=TEXT("/Engine/BasicShapes/Sphere.Sphere");
  Rock=false;
  Mesh=LoadObject<UStaticMesh>(nullptr,*Path);
 }
 auto* A=W->SpawnActor<AStaticMeshActor>(Position,FRotator::ZeroRotator);
 auto* C=A->GetStaticMeshComponent();
 C->SetMobility(EComponentMobility::Movable);
 C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
 C->SetStaticMesh(Mesh);
 A->SetActorScale3D(Scale);
 if(!Rock) if(auto* M=C->CreateDynamicMaterialInstance(0))
  M->SetVectorParameterValue(TEXT("Color"),FLinearColor::FromSRGBColor(FColor(uint8(RGB>>16),uint8(RGB>>8),uint8(RGB))));
 return A;
}
void AValeState::BeginPlay(){
 Super::BeginPlay();
 if(HasAuthority() && UGameplayStatics::DoesSaveGameExist(TEXT("ValeVillage"),0)){
  if(auto* S=Cast<UValeSave>(UGameplayStatics::LoadGameFromSlot(TEXT("ValeVillage"),0))){
   Wood=S->Wood; Stone=S->Stone; Built=S->Built;
  }
 }
 if(GetNetMode()==NM_DedicatedServer) return;
 auto* Sun=GetWorld()->SpawnActor<ADirectionalLight>(FVector(0,0,900),FRotator(-54,35,0));
 Sun->GetLightComponent()->SetMobility(EComponentMobility::Movable);
 Sun->GetLightComponent()->SetIntensity(5);
 Shape(GetWorld(),TEXT("Cube"),{0,0,-95},{120,120,1},0x399ab5);
 Shape(GetWorld(),TEXT("Cylinder"),{0,0,-50},{17,19,1},0x95c45a);
 for(int32 i=0;i<16;++i){
  double T=i*0.392699;
  double X=650*FMath::Cos(T),Y=740*FMath::Sin(T);
  if(i%3==0) Shape(GetWorld(),TEXT("Rock"),{X,Y,0},{0.65,0.65,0.65},0x94867d);
  else {
   Shape(GetWorld(),TEXT("Cylinder"),{X,Y,65},{0.46,0.46,1.3},0x804c32);
   Shape(GetWorld(),TEXT("Cone"),{X,Y,180},{2,2,3},0x31855a);
   Shape(GetWorld(),TEXT("Cone"),{X,Y,270},{1.5,1.5,2},0x6fa743);
  }
 }
 UE_LOG(LogTemp,Display,TEXT("Hearthvale ready: %d timber, %d stone, %d cottages"),Wood,Stone,Built);
}
bool AValeState::Apply(int32 Command){
 if(!HasAuthority() || Command<0 || Command>2) return false;
 if(Command==2 && (Wood<3 || Stone<2 || Built>=6)) return false;
 auto* S=NewObject<UValeSave>();
 S->Wood=FMath::Min(999,Wood+(Command==0?1:Command==2?-3:0));
 S->Stone=FMath::Min(999,Stone+(Command==1?1:Command==2?-2:0));
 S->Built=Built+(Command==2);
 if(!UGameplayStatics::SaveGameToSlot(S,TEXT("ValeVillage"),0)) return false;
 Wood=S->Wood; Stone=S->Stone; Built=S->Built; ForceNetUpdate();
 return true;
}
void AValeController::BeginPlay(){
 Super::BeginPlay();
 if(IsLocalController()){
  bAutoManageActiveCameraTarget=false;
  SetViewTarget(GetWorld()->SpawnActor<ACameraActor>(FVector(-1490,0,1440),FRotator(-42,0,0)));
  SetInputMode(FInputModeGameOnly());
 }
}
void AValeController::Act_Implementation(int32 Command){
 double Now=GetWorld()->GetTimeSeconds();
 if(Now-LastAction<0.2 || Command<0 || Command>7) return;
 LastAction=Now;
 if(Command>=3){ClassIndex=Command-3; Notice(TEXT("Class selected"));return;}
 auto* G=GetWorld()->GetGameState<AValeState>();
 if(G) Notice(G->Apply(Command)?TEXT("Village saved"):TEXT("Check cost, village limit or save access"));
}
void AValeController::Notice_Implementation(const FString& Text){Message=Text;}
void AValeController::PlayerTick(float Dt){
 Super::PlayerTick(Dt);
 if(!IsLocalController())return;
 const FKey Keys[]={EKeys::W,EKeys::S,EKeys::B,EKeys::One,EKeys::Two,EKeys::Three,EKeys::Four,EKeys::Five};
 for(int32 i=0;i<8;++i) if(WasInputKeyJustPressed(Keys[i])) Act(i);
 auto* G=GetWorld()->GetGameState<AValeState>();
 if(!G)return;
 if(Displayed<0) Displayed=0;
 while(Displayed<G->Built){
  int32 i=Displayed++;
  double X=i<3?240:-240,Y=(i%3-1)*335;
  Shape(GetWorld(),TEXT("Cube"),{X,Y,78},{2,2,1.56},0xffe1a5);
  Shape(GetWorld(),TEXT("Cone"),{X,Y,225},{3.3,3.3,1.5},0xc75238);
  Shape(GetWorld(),TEXT("Cube"),{X-101,Y,49},{0.08,0.58,0.98},0x644438);
 }
}
void AValeHud::DrawHUD(){
 Super::DrawHUD();
 auto* G=GetWorld()->GetGameState<AValeState>();
 auto* C=Cast<AValeController>(GetOwningPlayerController());
 if(!G||!C||!Canvas)return;
 float Scale=FMath::Min(1.6f,Canvas->SizeX/670.f);
 FLinearColor Ink(0.1f,0.04f,0.02f);
 DrawRect(Ink,14,14,622*Scale,85*Scale);
 DrawRect(FLinearColor(1,.82,.51,.97),17,17,622*Scale-6,85*Scale-6);
 DrawText(FString::Printf(TEXT("HEARTHVALE    %s [1-5]    Timber %d    Stone %d    Cottages %d/6"),Classes[C->ClassIndex],G->Wood,G->Stone,G->Built),Ink,24,23,nullptr,Scale);
 DrawText(TEXT("[W] Chop     [S] Mine     [B] Build cottage (3 timber + 2 stone)"),Ink,24,23+23*Scale,nullptr,Scale);
 DrawText(C->Message,Ink,24,23+46*Scale,nullptr,Scale);
}
