#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/GameStateBase.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/HUD.h"
#include "GameFramework/SaveGame.h"
#include "Vale.generated.h"

UCLASS()
class UValeSave : public USaveGame {
 GENERATED_BODY()
public:
 UPROPERTY() int32 Wood=0;
 UPROPERTY() int32 Stone=0;
 UPROPERTY() int32 Built=0;
};
UCLASS()
class AValeState : public AGameStateBase {
 GENERATED_BODY()
public:
 UPROPERTY(Replicated) int32 Wood=0;
 UPROPERTY(Replicated) int32 Stone=0;
 UPROPERTY(Replicated) int32 Built=0;
 virtual void BeginPlay() override;
 virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& Out) const override;
 bool Apply(int32 Command);
};
UCLASS()
class AValeController : public APlayerController {
 GENERATED_BODY()
public:
 virtual void BeginPlay() override;
 virtual void PlayerTick(float DeltaSeconds) override;
 UFUNCTION(Server,Reliable) void Act(int32 Command);
 UFUNCTION(Client,Reliable) void Notice(const FString& Text);
 UPROPERTY(Replicated) int32 ClassIndex=0;
 virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& Out) const override;
 FString Message;
 double LastAction=-10;
 int32 Displayed=-1;
};
UCLASS()
class AValeHud : public AHUD {
 GENERATED_BODY()
public:
 virtual void DrawHUD() override;
};
UCLASS()
class AValeMode : public AGameModeBase {
 GENERATED_BODY()
public:
 AValeMode();
};