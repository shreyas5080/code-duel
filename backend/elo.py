def get_elo(elo, custom_title=None):
    if elo >= 3000:
        return custom_title or "Overlord"
    elif elo >= 2800:
        return "International Grandmaster"
    elif elo >= 2500:
        return "Grandmaster"
    elif elo >= 2300:
        return "International Master"
    elif elo >= 2100:
        return "Master"
    elif elo >= 1900:
        return "Candidate Master"
    elif elo >= 1500:
        return "Expert"
    elif elo >= 1200:
        return "Class A"
    elif elo >= 1000:
        return "Class B"
    elif elo >= 800:
        return "Class C"
    elif elo >= 600:
        return "newbie"
    else:
        return "conditioned player"

def update_elo(my_elo, opp_elo, i_won):
    expected = 1 / (1 + 10 ** ((opp_elo - my_elo) / 400))
    
    actual = 1 if i_won else 0
    
    change = round(32 * (actual - expected))
    return my_elo + change, change

def check_achievements(my_elo, opp_elo, i_won, wrong_tries, opp_is_rank_1=False):
    badges = []
    
    if i_won and wrong_tries == 0:
        badges.append("Perfect Programmer")
    if i_won and opp_elo >= 3000:
        badges.append("Emperor Slayer")
    if i_won and opp_is_rank_1:
        badges.append("King Slayer")
    if i_won and (opp_elo - my_elo >= 200):
        badges.append("Underdog Legend")
        
    return badges